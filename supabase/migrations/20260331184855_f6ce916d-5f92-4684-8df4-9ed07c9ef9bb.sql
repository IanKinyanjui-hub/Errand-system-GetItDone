CREATE POLICY "Runners can accept pending errands"
ON public.errands
FOR UPDATE
TO authenticated
USING (status = 'pending' AND runner_id IS NULL)
WITH CHECK (status = 'accepted' AND runner_id = auth.uid());