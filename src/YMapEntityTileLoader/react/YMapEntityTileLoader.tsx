import type TReact from 'react';
import type {YMapEntity} from '@yandex/ymaps3-types';
import type {CustomReactify, OverrideProps} from '@yandex/ymaps3-types/reactify/reactify';
import type {
    GeojsonFeature,
    YMapEntityTileLoader as YMapEntityTileLoaderI,
    YMapEntityTileLoaderProps
} from '../YMapEntityTileLoader';
import throttle from 'lodash/throttle';

/**
 * Create reactified version of YMapEntityTileLoader module
 *
 * @example
 * ```jsx
 * <YMap location={LOCATION} ref={x => map = x}>
 *     <YMapDefaultSchemeLayer />
 *     <YMapDefaultFeaturesLayer />
 *     <YMapEntityTileLoader
 *          tileSize={TILE_SIZE}
 *          getFeatureId={useCallback((feature) => feature.id, [])}
 *          fetchTile={fetchTile}
 *          entity={useCallback(
 *              (feature) => (
 *                  <YMapFeature geometry={feature.geometry} properties={feature.properties} />
 *              ),
 *              []
 *          )}
 *          onFeatureAdd={useCallback((entity) => {
 *               setTotal((total) => total + entity.properties.area_sqkm);
 *          }, [])}
 *          onFeatureRemove={useCallback((entity) => {
 *              setTotal((total) => total - entity.properties.area_sqkm);
 *          }, [])}
 *     />
 * </YMap>
 * ```
 */

type YMapEntityTileLoaderReactifiedProps = OverrideProps<
    YMapEntityTileLoaderProps,
    {
        /** Function that returns YMapEntity react component to render feature*/
        entity: (feature: GeojsonFeature) => TReact.ReactElement;

        /**
         * Every time a new tile is loaded and new features are added,
         * React will re-calls render for each added feature.
         * To avoid this, you can set renderDelay (in milliseconds).
         * After this time, React will render all features at once render call.
         * @default 300
         */
        renderDelay?: number;
    }
>;

type YMapEntityTileLoaderImperative = new (
    props: YMapEntityTileLoaderReactifiedProps
) => YMapEntity<YMapEntityTileLoaderReactifiedProps>;
type YMapEntityTileLoaderR = TReact.ForwardRefExoticComponent<
    YMapEntityTileLoaderReactifiedProps & TReact.RefAttributes<YMapEntity<YMapEntityTileLoaderReactifiedProps>>
>;

export const DEFAULT_THROTTLE_TIMOUT = 300;

export const YMapEntityTileLoaderReactifyOverride: CustomReactify<YMapEntityTileLoaderI, YMapEntityTileLoaderR> = (
    YMapEntityTileLoaderI,
    {reactify, React}
) => {
    const YMapEntityTileLoaderReactified = reactify.entity(
        YMapEntityTileLoaderI as unknown as YMapEntityTileLoaderImperative
    );

    const FeaturesList = React.memo(
        ({
            features,
            getFeatureId,
            entity
        }: {
            features: GeojsonFeature[];
            entity: YMapEntityTileLoaderReactifiedProps['entity'];
            getFeatureId: YMapEntityTileLoaderReactifiedProps['getFeatureId'];
        }) => {
            return (
                <>
                    {features.map((feature) => (
                        <React.Fragment key={getFeatureId(feature)}>{entity(feature)}</React.Fragment>
                    ))}
                </>
            );
        }
    );

    const YMapEntityTileLoader = React.forwardRef<
        YMapEntity<YMapEntityTileLoaderReactifiedProps>,
        YMapEntityTileLoaderReactifiedProps
    >((props, ref) => {
        const [features, setFeatures] = React.useState<GeojsonFeature[]>([]);

        const updateFeaturesList = React.useMemo(
            () => throttle(setFeatures, props.renderDelay ?? DEFAULT_THROTTLE_TIMOUT),
            [props.renderDelay ?? DEFAULT_THROTTLE_TIMOUT]
        );

        const onFeatureAdd = React.useCallback(
            (feature: GeojsonFeature): false => {
                props.onFeatureAdd?.(feature);

                if (!features.includes(feature)) {
                    features.push(feature);
                }

                updateFeaturesList([...features]);

                return false;
            },
            [features]
        );

        const onFeatureRemove = React.useCallback(
            (feature: GeojsonFeature): false => {
                props.onFeatureRemove?.(feature);
                const index = features.indexOf(feature);
                if (index !== -1) {
                    features.splice(index, 1);
                }

                updateFeaturesList([...features]);

                return false;
            },
            [features]
        );

        return (
            <>
                <YMapEntityTileLoaderReactified
                    {...props}
                    ref={ref}
                    onFeatureAdd={onFeatureAdd}
                    onFeatureRemove={onFeatureRemove}
                />
                <FeaturesList features={features} getFeatureId={props.getFeatureId} entity={props.entity} />
            </>
        );
    });

    return YMapEntityTileLoader;
};
