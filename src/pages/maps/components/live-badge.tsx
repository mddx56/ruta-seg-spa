import { Badge } from '@/components/ui/badge'

export function LiveBadge() {
    return (
        <Badge variant='outline' className='gap-1.5 border-green-500/30 bg-green-500/15 text-green-600 dark:text-green-400'>
            <span className='relative flex h-2 w-2'>
                <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75' />
                <span className='relative inline-flex h-2 w-2 rounded-full bg-green-500' />
            </span>
            EN VIVO
        </Badge>
    )
}
