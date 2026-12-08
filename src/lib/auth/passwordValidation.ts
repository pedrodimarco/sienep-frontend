export interface PasswordFormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface PasswordFieldErrors {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 20;

/**
 * Valida el formulario de cambio de contraseña sin recortar ni transformar valores.
 */
export function validatePasswordChange(
  values: PasswordFormValues,
): PasswordFieldErrors {
  const { currentPassword, newPassword, confirmPassword } = values;
  const errors: PasswordFieldErrors = {};

  if (currentPassword.length === 0 || currentPassword.trim().length === 0) {
    errors.currentPassword = "La contraseña actual es obligatoria.";
  }

  if (newPassword.length === 0 || newPassword.trim().length === 0) {
    errors.newPassword = "La nueva contraseña es obligatoria.";
  } else if (
    newPassword.length < MIN_PASSWORD_LENGTH ||
    newPassword.length > MAX_PASSWORD_LENGTH
  ) {
    errors.newPassword =
      "La nueva contraseña debe tener entre 8 y 20 caracteres.";
  } else if (
    currentPassword.length > 0 &&
    newPassword === currentPassword
  ) {
    errors.newPassword =
      "La nueva contraseña debe ser distinta de la actual.";
  }

  if (confirmPassword.length === 0 || confirmPassword.trim().length === 0) {
    errors.confirmPassword = "Confirmá la nueva contraseña.";
  } else if (confirmPassword !== newPassword) {
    errors.confirmPassword =
      "La confirmación no coincide con la nueva contraseña.";
  }

  return errors;
}
