// Backend validation errors come back as { message: 'Validation failed', errors: [{field, message}] }.
// Prefer the specific field error over the generic top-level message.
export const getErrorMessage = (err, fallback = 'Something went wrong') => {
  const data = err?.response?.data;
  if (data?.errors?.length) return data.errors.map((e) => e.message).join('\n');
  return data?.message || fallback;
};
