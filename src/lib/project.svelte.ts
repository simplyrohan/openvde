import { Studio } from './codegen/codegen.svelte';

export class Project {
  studios: Studio[] = $state([]);

  dirHandle?: FileSystemDirectoryHandle;

  static async loadProject(dir: FileSystemDirectoryHandle): Promise<Project> {
    const project = new Project();
    project.dirHandle = dir;
    for await (const [name, handle] of dir.entries()) {
      if (handle.kind === 'file') {
        console.log(`file ${name}`);

        if (name.endsWith('.py')) {
          project.studios.push(
            Studio.fromCode(await (await handle.getFile()).text(), handle),
          );
        }
        // }
      } else if (handle.kind === 'directory') {
        console.log(`dir ${name}`);
      }
    }
    return project;
  }
}

export const currentProject: { project?: Project } = $state({});

export async function loadProject(dir: FileSystemDirectoryHandle) {
  return await Project.loadProject(dir);
}
