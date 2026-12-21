import { expect, it } from 'vitest';
import { parse } from 'yaml';
import { convertRun } from './docker-run-to-docker-compose-converter.service';

it.each(['', 'hello', 'docker run', 'docker run -p 8080:80', 'docker run --bad x nginx', 'docker run nginx && echo test', 'docker run nginx\ndocker run alpine'])('rejects incomplete or unsupported input %s', (cmd) => {
  expect(convertRun(cmd).yaml).toBe('');
});

it('preserves a port mapping, a Unicode variable and a continued line', () => {
  const { yaml } = convertRun('docker run --name docs ' + '\\\r\n' + '  -p 8080:80 -e TITLE=文档 nginx:alpine');
  expect(parse(yaml).services.nginx).toMatchObject({
    container_name: 'docs', ports: ['8080:80'], environment: ['TITLE=文档'], image: 'nginx:alpine',
  });
});

it('reports omitted flags next to a usable draft', () => {
  expect(convertRun('docker run --rm nginx').warnings).toEqual(['--rm']);
});
