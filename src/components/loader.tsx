import { Bone } from 'lucide-react'

export default function Loader() {
    return (
        <div className='w-full h-svh flex justify-center items-center'>
            <Bone className='animate-spin' size={32} />
            <span className='sr-only'>cargando</span>
        </div>
    )
}
