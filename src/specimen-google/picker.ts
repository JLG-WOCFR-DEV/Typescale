import { UiSchema } from '@effect/ui';
import { BrowserHost, Html } from '@effect/ui/html';
import { Effect, Fiber, Layer, Schema } from 'effect';
import { families } from './catalogue';

const Message = UiSchema.TaggedEnum({
    Search: { value: Schema.String },
    Pick: { name: Schema.String },
});
const Events = UiSchema.TaggedEnum({ Picked: { name: Schema.String } });

const Picker = Html.component({
    name: 'SpecimenFamilyPicker',
    props: Schema.Struct({ english: Schema.Boolean }),
    model: Schema.Struct({ query: Schema.String }),
    message: Message,
    events: Events,
}).make({
    init: () => ({ query: '' }),
    update: {
        Search: ($, { value }) => $.evolve({ query: value }),
        Pick: ($, { name }) => $.evolve({ query: '' }).emit(Events.Picked({ name })),
    },
    view: (h, model) => {
        const english = h.props.english;
        const query = model.query.trim().toLowerCase();
        const matches = query
            ? Array.from(families.keys())
                  .filter(name => name.toLowerCase().includes(query))
                  .slice(0, 10)
            : ['Epilogue', 'Baskervville', 'Gloock', 'Inter', 'Space Mono', 'Work Sans'];
        return h.div(
            h.label.children(
                english ? 'Search Google Fonts' : 'Rechercher dans Google Fonts',
                h.input
                    .attr('type', 'search')
                    .value(model.query)
                    .on('input', ({ value }) => Message.Search({ value }))
            ),
            matches.length
                ? h.div
                      .class('google-results')
                      .children(
                          matches.map(name =>
                              h.button
                                  .attr('type', 'button')
                                  .on('click', Message.Pick({ name }))
                                  .children(name)
                          )
                      )
                : h.p
                      .attr('role', 'status')
                      .children(english ? 'No matching family' : 'Aucune famille correspondante')
        );
    },
});

export function mountPicker(host: HTMLElement, english: boolean, add: (name: string) => void) {
    const layer = BrowserHost.mount(Picker, { english }, host, {
        head: false,
        onEmit: event => add(event.name),
    });
    const fiber = Effect.runFork(Layer.launch(layer));
    return () => {
        Effect.runFork(Fiber.interrupt(fiber));
    };
}
