
BEGIN;

-- TUTORING SESSIONS TABLE

CREATE TABLE public.tutoring_sessions (
  id integer PRIMARY KEY,
  subject text NOT NULL,
  tutor text NOT NULL,
  category text NOT NULL,
  description text NOT NULL,
  day text NOT NULL,
  start_time text NOT NULL,
  end_time text NOT NULL,
  room text NOT NULL,
  lat double precision NOT NULL,
  lng double precision NOT NULL,
  seats integer NOT NULL CHECK (seats >= 0),
  color text NOT NULL
);

-- BOOKINGS TABLE

CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id integer NOT NULL
    REFERENCES public.tutoring_sessions(id),
  user_id uuid NOT NULL
    REFERENCES auth.users(id),
  student_name text NOT NULL,
  student_email text NOT NULL,
  status text DEFAULT 'Booked',
  checked_in boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  checked_in_at timestamptz,
  UNIQUE (session_id, user_id)
);

-- ROW LEVEL SECURITY

ALTER TABLE public.tutoring_sessions
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.bookings
ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Read tutoring sessions"
ON public.tutoring_sessions
FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Read own bookings"
ON public.bookings
FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Create own bookings"
ON public.bookings
FOR INSERT TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND checked_in IS FALSE
  AND checked_in_at IS NULL
);

-- AUTOMATIC SEAT DEDUCTION

CREATE OR REPLACE FUNCTION public.deduct_session_seat()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.tutoring_sessions
  SET seats = seats - 1
  WHERE id = NEW.session_id
    AND seats > 0;

  IF NOT FOUND THEN
    RAISE EXCEPTION
      'No available seats for this session.';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER booking_seat_deduction
AFTER INSERT ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.deduct_session_seat();

-- GPS CHECK-IN FUNCTION

CREATE OR REPLACE FUNCTION public.check_in_booking(
  p_session_id integer,
  p_lat double precision,
  p_lng double precision
)
RETURNS double precision
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_lat double precision;
  v_lng double precision;
  v_distance double precision;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Please login first.';
  END IF;

  IF p_lat IS NULL OR p_lng IS NULL
    OR p_lat NOT BETWEEN -90 AND 90
    OR p_lng NOT BETWEEN -180 AND 180 THEN
    RAISE EXCEPTION 'Invalid GPS coordinates.';
  END IF;

  SELECT s.lat, s.lng
  INTO v_lat, v_lng
  FROM public.tutoring_sessions s
  JOIN public.bookings b
    ON b.session_id = s.id
  WHERE s.id = p_session_id
    AND b.user_id = auth.uid()
    AND b.checked_in IS FALSE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'No pending booking found.';
  END IF;

  IF v_lat IS NULL OR v_lng IS NULL THEN
    RAISE EXCEPTION 'Session location unavailable.';
  END IF;

  v_distance := 6371000 * 2 * asin(
    sqrt(
      least(
        1.0,
        power(sin(radians(v_lat - p_lat) / 2), 2)
        + cos(radians(p_lat))
        * cos(radians(v_lat))
        * power(sin(radians(v_lng - p_lng) / 2), 2)
      )
    )
  );

  IF v_distance > 100 THEN
    RAISE EXCEPTION
      'You are too far from the tutoring location (% meters).',
      round(v_distance::numeric);
  END IF;

  UPDATE public.bookings
  SET checked_in = true,
      checked_in_at = now()
  WHERE session_id = p_session_id
    AND user_id = auth.uid()
    AND checked_in IS FALSE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Booking already checked in.';
  END IF;

  RETURN v_distance;
END;
$$;

REVOKE ALL ON FUNCTION public.check_in_booking(
  integer, double precision, double precision
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.check_in_booking(
  integer, double precision, double precision
) TO authenticated;

GRANT SELECT ON public.tutoring_sessions
TO authenticated;

GRANT SELECT, INSERT ON public.bookings
TO authenticated;

COMMIT;
INSERT INTO public.tutoring_sessions SELECT * FROM json_populate_recordset(NULL::public.tutoring_sessions, '[{"id": 1, "day": "Mon", "lat": 8.4542, "lng": 124.6319, "room": "ICT Building, Lab 2", "color": "#2563EB", "seats": 5, "tutor": "Ana Cruz, BSIT 4", "subject": "Data Structures", "category": "Programming", "end_time": "16:30", "start_time": "15:00", "description": "Linked lists, stacks, queues, and trees, with worked exercises."}, {"id": 2, "day": "Mon", "lat": 8.4549, "lng": 124.6325, "room": "Science Hall, Room 201", "color": "#7C3AED", "seats": 8, "tutor": "Miguel Santos, BSCE 3", "subject": "Calculus 1", "category": "Math", "end_time": "17:00", "start_time": "15:30", "description": "Limits, derivatives, and practice for the long exam."}, {"id": 3, "day": "Tue", "lat": 8.4542, "lng": 124.6319, "room": "ICT Building, Lab 1", "color": "#0891B2", "seats": 6, "tutor": "Lea Ramos, BSIT 3", "subject": "Web Development", "category": "Programming", "end_time": "14:30", "start_time": "13:00", "description": "HTML, CSS, and JavaScript basics for your first website."}, {"id": 4, "day": "Wed", "lat": 8.4549, "lng": 124.6325, "room": "Science Hall, Room 105", "color": "#16A34A", "seats": 4, "tutor": "Carlo Reyes, BSEE 4", "subject": "General Physics", "category": "Science", "end_time": "11:30", "start_time": "10:00", "description": "Kinematics and forces, one problem set at a time."}, {"id": 5, "day": "Thu", "lat": 8.4536, "lng": 124.6312, "room": "Library, Study Hall B", "color": "#EA580C", "seats": 10, "tutor": "Bea Lim, BSEd 4", "subject": "Technical Writing", "category": "Languages", "end_time": "17:00", "start_time": "16:00", "description": "Reports, citations, and clear sentences for capstone papers."}, {"id": 6, "day": "Fri", "lat": 8.4531, "lng": 124.633, "room": "Business Hall, Room 3", "color": "#CA8A04", "seats": 6, "tutor": "Paolo Tan, BSBA 3", "subject": "Accounting Basics", "category": "Business", "end_time": "10:30", "start_time": "09:00", "description": "Debits, credits, and the accounting cycle with sample entries."}, {"id": 7, "day": "Fri", "lat": 8.4549, "lng": 124.6325, "room": "Science Hall, Room 201", "color": "#DB2777", "seats": 5, "tutor": "Nina Flores, BSCS 4", "subject": "Discrete Math", "category": "Math", "end_time": "15:30", "start_time": "14:00", "description": "Logic, sets, and proofs with step-by-step solutions."}, {"id": 8, "day": "Sat", "lat": 8.4542, "lng": 124.6319, "room": "ICT Building, Lab 3", "color": "#DC2626", "seats": 7, "tutor": "Ivan Garcia, BSIT 4", "subject": "Database Systems", "category": "Programming", "end_time": "10:00", "start_time": "08:00", "description": "ER diagrams, normalization, and SQL queries for your project."}]'::json);