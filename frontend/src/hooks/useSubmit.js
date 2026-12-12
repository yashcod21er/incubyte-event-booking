import { useState } from "react";
import { getErrorMessage } from "../utils/errors";

/** Runs a write request, exposing whether it is in flight and why it failed. */
export const useSubmit = (action) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (...args) => {
    setIsSubmitting(true);
    setError(null);

    try {
      await action(...args);
    } catch (failure) {
      setError(getErrorMessage(failure));
    } finally {
      setIsSubmitting(false);
    }
  };

  return { submit, isSubmitting, error };
};
