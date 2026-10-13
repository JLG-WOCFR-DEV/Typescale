import type { Face } from '../data/library';
import { EditorialCourseRoom } from './CourseFrame';
import { ParagraphCourse } from './ParagraphCourse';
export function EditionRoom({ face }: { face: Face }) {
    return <EditorialCourseRoom face={face} room="edition" course={ParagraphCourse} />;
}
