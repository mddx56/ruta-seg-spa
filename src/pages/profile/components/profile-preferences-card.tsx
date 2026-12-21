import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

import { SegmentedFilter } from '@/components/data-view/segmented-filter'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { usePreferences, type ThemePreference } from '@/stores/preferences-store'

const THEME_OPTIONS = [
    { value: 'light', label: 'Claro' },
    { value: 'dark', label: 'Oscuro' },
    { value: 'system', label: 'Sistema' },
] as const satisfies ReadonlyArray<{ value: ThemePreference; label: string }>

export function ProfilePreferencesCard() {
    const theme = usePreferences((state) => state.theme)
    const setTheme = usePreferences((state) => state.setTheme)
    const highlight = usePreferences((state) => state.highlightNewAlerts)
    const setHighlight = usePreferences((state) => state.setHighlightNewAlerts)

    return (
        <Card>
            <CardHeader>
                <CardTitle>Preferencias</CardTitle>
                <CardDescription>Cómo ves el monitoreo en este navegador.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <Label>Tema</Label>
                    <SegmentedFilter label="Tema" options={THEME_OPTIONS} value={theme} onChange={setTheme} />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-md border p-3">
                    <Label htmlFor="highlight-alerts" className="m-0">
                        Resaltar alertas nuevas en el mapa
                    </Label>
                    <Switch id="highlight-alerts" checked={highlight} onCheckedChange={setHighlight} />
                </div>
                <Button variant="outline" size="sm" asChild>
                    <Link to="/notifications">
                        Elegir qué notificaciones recibo
                        <ChevronRight className="ml-1 h-4 w-4" />
                    </Link>
                </Button>
            </CardContent>
        </Card>
    )
}
