import { UiSchema } from '@effect/ui';
import { BrowserHost, Html } from '@effect/ui/html';
import { Effect, Fiber, Schema } from 'effect';
import { families, type Choice } from './catalogue';

const Props = Schema.Struct({
    family: Schema.String,
    cut: Schema.String,
    axes: Schema.Record(Schema.String, Schema.Number),
    english: Schema.Boolean,
});
const Messages = UiSchema.TaggedEnum({
    Cut: { value: Schema.String },
    Axis: { tag: Schema.String, value: Schema.Number },
});
type Props = typeof Props.Type;
const Variants = Html.component({
    name: 'SpecimenVariants',
    props: Props,
    model: Schema.Null,
    message: Messages,
    events: Messages,
}).make({
    init: () => null,
    update: ($, message) => $.emit(message),
    view: h => {
        const { family, cut, axes, english } = h.props;
        const spec = families.get(family)!;
        return h.div.class('google-variants').children(
            h.label.children(
                'Style',
                h.select
                    .value(cut)
                    .on('change', ({ value }) => Messages.Cut({ value }))
                    .children(
                        spec[0]
                            .split(',')
                            .map(c =>
                                h.option
                                    .attr('value', c)
                                    .children(
                                        String(parseInt(c)) +
                                            (c.endsWith('i')
                                                ? english
                                                    ? ' italic'
                                                    : ' italique'
                                                : '')
                                    )
                            )
                    )
            ),
            spec[1]
                .filter(([tag]) => tag !== 'ital')
                .map(([tag, min, max, initial]) => {
                    const value = axes[tag] ?? (tag === 'wght' ? parseInt(cut) : initial);
                    return h.label.children(
                        tag + ' · ' + value,
                        h.input
                            .attrs({
                                type: 'range',
                                min: String(min),
                                max: String(max),
                                step: max - min > 10 ? '1' : '0.01',
                                'aria-label': family + ' ' + tag,
                            })
                            .value(String(value))
                            .on('input', ({ value }) =>
                                Messages.Axis({ tag, value: Number(value) })
                            )
                    );
                })
        );
    },
});

export function mountVariants(host: HTMLElement, initial: Props, change: (choice: Choice) => void) {
    let props = initial;
    let setProps: ((props: Props) => void) | undefined;
    const task = Effect.gen(function* () {
        const root = yield* BrowserHost.mountEffect(Variants, props, host, {
            head: false,
            onEmit: event => {
                const { family, cut, axes } = props;
                change(
                    event._tag === 'Cut'
                        ? { family, cut: event.value, axes: {} }
                        : { family, cut, axes: { ...axes, [event.tag]: event.value } }
                );
            },
        });
        setProps = root.setProps;
        root.setProps(props);
        yield* Effect.never;
    });
    const fiber = Effect.runFork(Effect.scoped(task));
    return {
        update: (next: Props) => {
            props = next;
            setProps?.(next);
        },
        dispose: () => {
            Effect.runFork(Fiber.interrupt(fiber));
        },
    };
}
