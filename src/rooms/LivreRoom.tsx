import type { Face } from '../data/library';
import { EditorialCourseRoom } from './CourseFrame';
import { BookCourse } from './BookCourse';
export function LivreRoom({ face }: { face: Face }) {
    return <EditorialCourseRoom face={face} room="livre" course={BookCourse} />;
}
