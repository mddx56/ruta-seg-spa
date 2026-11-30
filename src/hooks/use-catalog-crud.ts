import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { getErrorMessage } from "@/lib/api-error";

interface CatalogCrudOptions<TValues> {
    /** Clave de la lista: se invalida al crear, editar o eliminar. */
    queryKey: QueryKey;
    create: (values: TValues) => Promise<unknown>;
    update: (id: string, values: TValues) => Promise<unknown>;
    remove: (id: string) => Promise<unknown>;
    messages: { created: string; updated: string; removed: string };
    /** Otras listas que dependen de esta (por ejemplo, las marcas dentro de los modelos). */
    alsoInvalidate?: QueryKey[];
}

/** Crear, editar y eliminar de un catálogo: refresca las listas y avisa el resultado en un solo lugar. */
export function useCatalogCrud<TValues, TItem extends { id: string }>({
    queryKey,
    create,
    update,
    remove,
    messages,
    alsoInvalidate = [],
}: CatalogCrudOptions<TValues>) {
    const queryClient = useQueryClient();
    const refresh = () => Promise.all([queryKey, ...alsoInvalidate].map((key) => queryClient.invalidateQueries({ queryKey: key })));

    // Sin onError: el formulario decide si marca un campo o muestra el aviso.
    const save = useMutation({
        mutationFn: ({ item, values }: { item?: TItem | null; values: TValues }) => (item ? update(item.id, values) : create(values)),
        onSuccess: (_result, { item }) => {
            refresh();
            toast.success(item ? messages.updated : messages.created);
        },
    });

    const destroy = useMutation({
        mutationFn: (item: TItem) => remove(item.id),
        onSuccess: () => {
            refresh();
            toast.success(messages.removed);
        },
        onError: (error) => toast.error(getErrorMessage(error)),
    });

    return { save, destroy };
}
