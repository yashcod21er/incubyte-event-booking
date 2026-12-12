import { Link, useLocation, useNavigate } from "react-router";
import * as authApi from "../../api/authApi";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Field from "../../components/Field";
import { useForm } from "../../hooks/useForm";
import { useSubmit } from "../../hooks/useSubmit";
import AuthLayout from "./AuthLayout";
import { useAuth } from "./authContext";
import { validateRegistration } from "./validation";

export default function RegisterPage() {
  const { login } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();

  const { submit, isSubmitting, error } = useSubmit(async (values) => {
    await authApi.register(values);

    try {
      await login(values);
    } catch {
      // The account exists, so registering again would fail. Finish at login.
      navigate("/login", { state: { ...state, email: values.email } });
    }
  });

  const { fieldProps, handleSubmit } = useForm({
    initialValues: { name: "", email: "", password: "" },
    validate: validateRegistration,
    onSubmit: submit,
  });

  return (
    <AuthLayout title="Create an account" intro="It takes a minute, then you can book.">
      <title>Create an account | Box Office</title>
      {error && <Alert className="mb-6">{error}</Alert>}
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
        <Field label="Name" autoComplete="name" {...fieldProps("name")} />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          {...fieldProps("email")}
        />
        <Field
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters."
          {...fieldProps("password")}
        />
        <Button type="submit" className="w-full" isBusy={isSubmitting} busyLabel="Creating account…">
          Create account
        </Button>
      </form>
      <p className="mt-6 text-muted">
        Already registered?{" "}
        <Link to="/login" state={state} className="inline-block py-2 font-semibold text-sun underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
