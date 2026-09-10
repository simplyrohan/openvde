import { Studio } from './codegen/codegen.svelte';

export class Project {
  studios: Studio[] = [];

  dirHandle?: FileSystemDirectoryHandle;

  static async loadProject(dir: FileSystemDirectoryHandle): Promise<Project> {
    const project = new Project();
    project.dirHandle = dir;
    for await (const [name, handle] of dir.entries()) {
      if (handle.kind === 'file') {
        console.log(`file ${name}`);

        if (name.endsWith('.py')) {
          project.studios.push(
            Studio.fromCode(await (await handle.getFile()).text(), name),
          );
        }
        // }
      } else if (handle.kind === 'directory') {
        console.log(`dir ${name}`);
      }
    }
    return project;
  }

  async writeFile(filename: string, content: string) {
    if (!this.dirHandle) {
      throw new Error('No directory handle');
    }

    const fileHandle = await this.dirHandle.getFileHandle(filename);

    const writable = await fileHandle.createWritable();

    await writable.write(content);
    await writable.close();
  }
}

export const currentProject: { project?: Project } = $state({});

export async function loadProject(dir: FileSystemDirectoryHandle) {
  return await Project.loadProject(dir);
}
