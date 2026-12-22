import { ref,shallowRef } from 'vue';
import type { C } from 'vue-router/dist/createDataLoader-40444d67.js';
export interface CrudService<T, C, U> {
    getAll(): Promise<T[]>;
    create(data: C): Promise<T>;
    update(id: number, data: C): Promise<T>;
    patch(id: number, data: U): Promise<T>;
    delete(id: number): Promise<void>;
}
export function useCrud<
    T extends { id: number },
    C extends object,
    U extends object>(service: CrudService<T, C, U>) {
    const items = shallowRef<T[]>([]);
    const loading = ref(false);
    const error = ref<string | null>(null);

    async function load() {
        loading.value = true;
        error.value = null;
        try {
            const data = await service.getAll();
            items.value = data;
        } catch (err: unknown) {
            error.value = err instanceof Error
                ? err.message : 'Error al obtener los datos';
        }
        finally {
            loading.value = false;
        }
    }
    async function create(data: C) {
        error.value = null;
        try {
            const response = await service.create(data);
            const newId = items.value.length >
                0 ? Math.max(...items.value.map(item => item.id)) + 1 : 1

            const newItem = { ...response, id: newId } as T;
            items.value = [...items.value, newItem];
            return newItem;
        }
        catch (err: unknown) {
            error.value = err instanceof Error
                ? err.message : 'Error al crear el elemento';
            throw err;
        }
    }
    async function update(id: number, data: C) {
        error.value = null

        try {
            const response = await service.update(id, data)

            const updatedItem = {
                ...response,
                id,
            } as T

            items.value = items.value.map(item =>
                item.id === id ? updatedItem : item
            )

            return updatedItem
        } catch (err: unknown) {
            error.value = err instanceof Error
                ? err.message
                : 'Error al actualizar el registro'

            throw err
        }
    }

    // Actualizar parcialmente un registro
    async function patch(id: number, data: U) {
        error.value = null

        try {
            const response = await service.patch(id, data)

            const existing = items.value.find(item => item.id === id)

            if (!existing) {
                throw new Error('El registro no existe en el estado local')
            }

            const updatedItem = {
                ...existing,
                ...response,
                ...data,
                id,
            } as T

            items.value = items.value.map(item =>
                item.id === id ? updatedItem : item
            )

            return updatedItem
        } catch (err: unknown) {
            error.value = err instanceof Error
                ? err.message
                : 'Error al actualizar parcialmente el registro'

            throw err
        }
    }

    // Eliminar un registro
    async function remove(id: number) {
        error.value = null

        try {
            await service.delete(id)

            items.value = items.value.filter(item => item.id !== id)
        } catch (err: unknown) {
            error.value = err instanceof Error
                ? err.message
                : 'Error al eliminar el registro'

            throw err
        }
    }

    return {
        items,
        loading,
        error,
        load,
        create,
        update,
        patch,
        remove,
    }
}
