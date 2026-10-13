import type { PathCommand } from 'fontkit';

export type EditablePoint = {
    command: number;
    argument: number;
    kind: 'anchor' | 'handle';
    x: number;
    y: number;
};

/** Addresses refer to the parsed path, never to the shared font data. */
export function editablePoints(commands: PathCommand[]): EditablePoint[] {
    return commands.flatMap((command, index) => {
        const points: EditablePoint[] = [];
        for (let argument = 0; argument < command.args.length; argument += 2) {
            points.push({
                command: index,
                argument,
                kind: argument === command.args.length - 2 ? 'anchor' : 'handle',
                x: command.args[argument],
                y: command.args[argument + 1],
            });
        }
        return points;
    });
}

export function moveBezierPoint(
    commands: PathCommand[],
    point: EditablePoint,
    x: number,
    y: number
): PathCommand[] {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return commands;
    // Some parsers explicitly repeat the start at the end of a closed contour.
    // Keep that seam joined when either of its coincident anchors is moved.
    let start = point.command;
    while (start > 0 && commands[start].command !== 'moveTo') start -= 1;
    let end = start + 1;
    while (end < commands.length && commands[end].command !== 'moveTo') end += 1;
    const last = commands[end - 1]?.command === 'closePath' ? end - 2 : -1;
    const lastArgument = last >= 0 ? commands[last].args.length - 2 : -1;
    const joined =
        last > start &&
        commands[last].args[lastArgument] === commands[start].args[0] &&
        commands[last].args[lastArgument + 1] === commands[start].args[1];
    const seam =
        joined && point.kind === 'anchor' && (point.command === start || point.command === last);

    return commands.map((command, index) => {
        const argument =
            index === point.command
                ? point.argument
                : seam && index === start
                  ? 0
                  : seam && index === last
                    ? lastArgument
                    : -1;
        if (argument < 0) return command;
        const args = [...command.args];
        args[argument] = Math.round(x);
        args[argument + 1] = Math.round(y);
        return { ...command, args };
    });
}
