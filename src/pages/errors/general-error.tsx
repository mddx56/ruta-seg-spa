import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface GeneralErrorProps extends React.HTMLAttributes<HTMLDivElement> {
    minimal?: boolean
}

export default function GeneralError({
    className,
    minimal = false,
}: GeneralErrorProps) {
    const navigate = useNavigate()
    return (
        <div className={cn('h-svh w-full', className)}>
            <div className='m-auto flex h-full w-full flex-col items-center justify-center gap-2'>
                {!minimal && (
                    <h1 className='text-[7rem] font-bold leading-tight'>500</h1>
                )}
                <span className='font-medium'>Lo sentimos! Algo salió mal {`:')`}</span>
                <p className='text-center text-muted-foreground'>
                    Lo sentimos por la molestia. <br /> Por favor, intente de nuevo más tarde.
                </p>
                {!minimal && (
                    <div className='mt-6 flex gap-4'>
                        <Button variant='outline' onClick={() => navigate(-1)}>
                            Volver Atrás
                        </Button>
                        <Button onClick={() => navigate('/')}>Volver al Inicio</Button>
                    </div>
                )}
            </div>
        </div>
    )
}
