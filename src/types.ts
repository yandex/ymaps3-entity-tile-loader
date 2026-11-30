declare module '@yandex/ymaps3-types/import' {
    interface Import {
        (pkg: '@yandex/ymaps3-entity-tile-loader'): Promise<typeof import('./index')>;
    }
}

export {};
