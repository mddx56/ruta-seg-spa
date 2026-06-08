import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import ThemeSwitch from "@/components/theme-switch";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import topNav from "@/data/top-nav";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent, CardHeader,
    CardTitle
} from "@/components/ui/card";
import { FileSpreadsheet, Upload } from "lucide-react";

export default function SettingsPage() {
    return (
        <Layout>
            <LayoutHeader>
                <TopNav links={topNav} />
                <div className="ml-auto flex items-center space-x-4">
                    <ThemeSwitch />
                    <UserNav />
                </div>
            </LayoutHeader>

            <LayoutBody className="space-y-4">
                <div className="flex items-center justify-between space-y-2">
                    <h2 className="text-3xl font-bold tracking-tight">Configuraciones</h2>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Importar Clientes
                            </CardTitle>
                            <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">Clientes</div>
                            <p className="text-xs text-muted-foreground mb-4">
                                Importar datos de clientes desde un archivo Excel.
                            </p>
                            <Button className="w-full">
                                <Upload className="mr-2 h-4 w-4" /> Seleccionar Archivo
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Importar Usuarios
                            </CardTitle>
                            <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">Usuarios</div>
                            <p className="text-xs text-muted-foreground mb-4">
                                Importar datos de usuarios desde un archivo Excel.
                            </p>
                            <Button className="w-full">
                                <Upload className="mr-2 h-4 w-4" /> Seleccionar Archivo
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </LayoutBody>
        </Layout>
    );
}
