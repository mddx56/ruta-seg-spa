import { FormDialog } from "./form-dialog";

interface AlertModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    loading: boolean;
    title?: string;
    description?: string;
    cancelLabel?: string;
    confirmLabel?: string;
}

/** Confirmación de una acción delicada: el mismo diálogo de siempre, con el botón en rojo. */
export const AlertModal: React.FC<AlertModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    loading,
    title = "¿Estás seguro?",
    description = "Esta acción no se puede deshacer.",
    cancelLabel = "Cancelar",
    confirmLabel = "Continuar",
}) => (
    <FormDialog
        title={title}
        description={description}
        isOpen={isOpen}
        onClose={onClose}
        onConfirm={onConfirm}
        confirmLabel={confirmLabel}
        cancelLabel={cancelLabel}
        loading={loading}
        destructive
    />
);
