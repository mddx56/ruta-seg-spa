import { Button } from '@/components/ui/button'

export default function MaintenanceError() {
    return (
        <div className='h-svh'>
            <div className='m-auto flex h-full w-full flex-col items-center justify-center gap-2'>
                <h1 className='text-[7rem] font-bold leading-tight'>503</h1>
                <span className='font-medium'>En Mantenimiento ☠️</span>
                <p className='text-center text-muted-foreground'>
                    Lo sentimos por la molestia. <br />
                    Por favor, intente de nuevo más tarde.
                </p>
                <div className='mt-6 flex gap-4'>
                    <Button variant='outline'>Aprender más</Button>
                </div>
            </div>
        </div>
    )
}
