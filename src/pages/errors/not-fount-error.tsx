import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function NotFoundError() {
  const navigate = useNavigate();
  return (
    <div className="h-svh">
      <div className="m-auto flex h-full w-full flex-col items-center justify-center gap-2">
        <h1 className="text-[7rem] font-bold leading-tight">404</h1>
        <span className="font-medium">¡Ups! ¡Página no encontrada!</span>
        <p className="text-center text-muted-foreground">
          Parece la página que estás buscando <br />
          no existe o podría haber sido eliminado.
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
