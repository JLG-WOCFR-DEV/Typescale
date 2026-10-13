import type { Face } from '../data/library';
import { EditorialCourseRoom } from './CourseFrame';
import { PageCourse } from './PageCourse';
export function MaquetteRoom({ face }: { face: Face }) {
    return <EditorialCourseRoom face={face} room="maquette" course={PageCourse} />;
}
