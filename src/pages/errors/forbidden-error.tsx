import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function ForbiddenError() {
  const navigate = useNavigate();
  return (
    <div className="h-svh">
      <div className="m-auto flex h-full w-full flex-col items-center justify-center gap-2">
        <h1 className="text-[7rem] font-bold leading-tight">403</h1>
        <span className="font-medium">No tienes acceso a esta pantalla</span>
        <p className="text-center text-muted-foreground">
          Tu rol no tiene permiso para verla. <br />
          Si lo necesitas, pídele acceso al administrador de tu empresa.
        </p>
        <div className="mt-6 flex gap-4">
          <Button variant="outline" onClick={() => navigate(-1)}>
            Volver atrás
          </Button>
          <Button onClick={() => navigate("/")}>Volver al inicio</Button>
        </div>
      </div>
    </div>
  );
}
