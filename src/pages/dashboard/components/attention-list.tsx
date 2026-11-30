import { CheckCircle2 } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { deviceLabel } from '@/lib/device-category'
import type { CategorizedDevice } from '@/types/categorized-device'
import { ATTENTION_LABELS, type AttentionItem } from '../lib/fleet-stats'

interface AttentionListProps {
    items: AttentionItem[]
    onSelect: (device: CategorizedDevice) => void
}

export function AttentionList({ items, onSelect }: AttentionListProps) {
    return (
        <Card className='flex flex-col'>
            <CardHeader>
                <CardTitle>Requieren atención</CardTitle>
                <CardDescription>
                    {items.length === 0 ? 'Sin novedades' : `${items.length} vehículos con novedades`}
                </CardDescription>
            </CardHeader>
            <CardContent className='min-h-0 flex-1'>
                {items.length === 0 ? (
                    <div className='flex h-[280px] flex-col items-center justify-center gap-2 text-sm text-muted-foreground'>
                        <CheckCircle2 className='size-8 text-green-600 dark:text-green-400' aria-hidden />
                        Toda la flota reporta con normalidad
                    </div>
                ) : (
                    <ScrollArea className='h-[280px]'>
                        <ul className='flex flex-col gap-1 pr-3'>
                            {items.map(({ device, reasons }) => (
                                <li key={device.imei}>
                                    <Button
                                        variant='ghost'
                                        onClick={() => onSelect(device)}
                                        className='h-auto w-full justify-between gap-2 whitespace-normal px-2 py-2 font-normal'
                                    >
                                        <span className='truncate text-sm font-medium'>{deviceLabel(device)}</span>
                                        <span className='flex flex-wrap justify-end gap-1'>
                                            {reasons.map((reason) => (
                                                <Badge key={reason} variant='outline' className='px-1.5 py-0'>
                                                    {ATTENTION_LABELS[reason]}
                                                </Badge>
                                            ))}
                                        </span>
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </ScrollArea>
                )}
            </CardContent>
        </Card>
    )
}
