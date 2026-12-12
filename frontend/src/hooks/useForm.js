import { useState } from "react";

/**
 * Form state with validation on submit. `validate(values)` returns an object of
 * messages keyed by field name; the first invalid field receives focus.
 */
export const useForm = ({ initialValues, validate, onSubmit }) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = ({ target: { name, value } }) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = validate(values);
    const [firstInvalid] = Object.keys(nextErrors);
    setErrors(nextErrors);

    if (firstInvalid) {
      event.currentTarget.elements.namedItem(firstInvalid)?.focus();
      return undefined;
    }

    return onSubmit(values);
  };

  const fieldProps = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: handleChange,
  });

  return { values, fieldProps, handleSubmit };
};
