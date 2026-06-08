import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { Database, FileCode, Loader2, Download } from 'lucide-react';
import { backupService } from '@/services/backup-service';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { Layout, LayoutBody, LayoutHeader } from "@/components/custom/layout";
import { TopNav } from "@/components/top-nav";
import { UserNav } from "@/components/user-nav";
import ThemeSwitch from "@/components/theme-switch";
import topNav from "@/data/top-nav";

export default function BackupPage() {
    const [loading, setLoading] = useState<'full' | 'schema' | null>(null);

    const handleBackup = async (type: 'full' | 'schema') => {
        if (loading) return;

        try {
            setLoading(type);
            const isFull = type === 'full';

            const action = isFull ? backupService.downloadFullBackup : backupService.downloadSchemaBackup;

            const promise = action();

            toast.promise(promise, {
                loading: isFull ? 'Generando Backup Completo...' : 'Generando Backup del Esquema...',
                success: (data: Blob) => {
                    const url = window.URL.createObjectURL(data);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `backup-${type}-${new Date().toISOString().split('T')[0]}.sql`;
                    document.body.appendChild(a);
                    a.click();
                    window.URL.revokeObjectURL(url);
                    document.body.removeChild(a);
                    return 'Archivo descargado correctamente';
                },
                error: 'Error al realizar el backup',
            });

            await promise;
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(null);
        }
    };

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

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
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex items-center justify-between space-y-2"
                >
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Centro de Respaldos</h2>
                        <p className="text-muted-foreground">
                            Gestiona y descarga copias de seguridad de tu base de datos de forma segura y eficiente.
                        </p>
                    </div>
                </motion.div>

                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid gap-6 md:grid-cols-2"
                >
                    {/* Full Backup Card */}
                    <BackupCard
                        type="full"
                        title="Backup Completo"
                        description="Exporta toda la estructura y los datos actuales. Recomendado para respaldos periódicos."
                        icon={<Database className="w-8 h-8" />}
                        loading={loading === 'full'}
                        onClick={() => handleBackup('full')}
                        variant="default"
                    />

                    {/* Schema Backup Card */}
                    <BackupCard
                        type="schema"
                        title="Backup de Esquema"
                        description="Exporta solo la estructura de tablas y relaciones. Útil para desarrollo y migraciones."
                        icon={<FileCode className="w-8 h-8" />}
                        loading={loading === 'schema'}
                        onClick={() => handleBackup('schema')}
                        variant="default"
                    />
                </motion.div>
            </LayoutBody>
        </Layout>
    );
}

interface BackupCardProps {
    type: string;
    title: string;
    description: string;
    icon: React.ReactNode;
    loading: boolean;
    onClick: () => void;
    variant: 'default' | 'outline';
}

function BackupCard({ title, description, icon, loading, onClick, variant }: BackupCardProps) {
    return (
        <motion.div
            variants={{
                hidden: { y: 20, opacity: 0 },
                show: { y: 0, opacity: 1 }
            }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className={cn(
                "relative overflow-hidden rounded-3xl p-8 transition-all duration-300",
                "bg-card border shadow-sm hover:shadow-xl",
                variant === 'default'
                    ? "border-primary/20 bg-gradient-to-br from-background via-background to-primary/5"
                    : "border-border bg-gradient-to-br from-background via-background to-secondary/10"
            )}
        >
            <div className="absolute top-0 right-0 p-3 opacity-10 pointer-events-none transform translate-x-1/3 -translate-y-1/3">
                <div className={cn("w-48 h-48 rounded-full blur-3xl", variant === 'default' ? "bg-primary" : "bg-secondary")} />
            </div>

            <div className="relative z-10 flex flex-col h-full justify-between gap-8">
                <div className="space-y-4">
                    <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center transition-colors",
                        variant === 'default' ? "bg-primary/10 text-primary" : "bg-secondary/20 text-secondary-foreground"
                    )}>
                        {loading ? <Loader2 className="w-7 h-7 animate-spin" /> : icon}
                    </div>

                    <div>
                        <h3 className="text-2xl font-semibold tracking-tight mb-2">{title}</h3>
                        <p className="text-muted-foreground leading-relaxed">
                            {description}
                        </p>
                    </div>
                </div>

                <Button
                    size="default"
                    className={cn(
                        "w-full text-base font-medium shadow-none transition-all duration-300",
                        loading && "opacity-80 cursor-not-allowed"
                    )}
                    variant={variant === 'default' ? 'default' : 'secondary'}
                    onClick={onClick}
                    disabled={loading}
                >
                    {loading ? (
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 bg-current rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                            <div className="h-2 w-2 bg-current rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                            <div className="h-2 w-2 bg-current rounded-full animate-bounce"></div>
                        </div>
                    ) : (
                        <span className="flex items-center gap-2">
                            <Download className="w-4 h-4" />
                            Generar y Descargar
                        </span>
                    )}
                </Button>
            </div>
        </motion.div>
    );
}
