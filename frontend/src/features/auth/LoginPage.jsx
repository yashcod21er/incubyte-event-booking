import { Link, useLocation } from "react-router";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Field from "../../components/Field";
import { useForm } from "../../hooks/useForm";
import { useSubmit } from "../../hooks/useSubmit";
import AuthLayout from "./AuthLayout";
import { useAuth } from "./authContext";
import { validateLogin } from "./validation";

export default function LoginPage() {
  const { login, hasExpired } = useAuth();
  const { state } = useLocation();
  const { submit, isSubmitting, error } = useSubmit(login);
  const { fieldProps, handleSubmit } = useForm({
    initialValues: { email: state?.email ?? "", password: "" },
    validate: validateLogin,
    onSubmit: submit,
  });

  return (
    <AuthLayout title="Log in" intro="See what’s on and pick up your bookings.">
      <title>Log in | Box Office</title>
      {state?.email && (
        <Alert tone="success" className="mb-6">
          Your account is ready. Log in to continue.
        </Alert>
      )}
      {hasExpired && !error && (
        <Alert tone="success" className="mb-6">
          Your session has ended. Log in again to continue.
        </Alert>
      )}
      {error && <Alert className="mb-6">{error}</Alert>}
      <form noValidate onSubmit={handleSubmit} className="space-y-5">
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
          autoComplete="current-password"
          {...fieldProps("password")}
        />
        <Button type="submit" className="w-full" isBusy={isSubmitting} busyLabel="Logging in…">
          Log in
        </Button>
      </form>
      <p className="mt-6 text-muted">
        New here?{" "}
        <Link to="/register" state={state?.from && { from: state.from }} className="inline-block py-2 font-semibold text-sun underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
