import { createAulaAbiertaAdapter } from './aula-abierta';
import { createMiramAdapter } from './miram';
import { createTarragonaAdapter } from './tarragona-centres-civics';
import { createZaragozaAdapter } from './zaragoza-centros-civicos';
import { createGironaAdapter } from './girona-centres-civics';
import { createVitoriaAdapter } from './vitoria-gasteiz-actividades';
import { createElPratAdapter } from './el-prat-cursos';
import { createSabadellAdapter } from './sabadell-centres-civics';
import { createReusAdapter } from './reus-inscripcions';
import { createMadridAdapter } from './madrid-datos-cursos';
import { createMadridAgendaAdapter } from './madrid-datos-agenda';
import { createMalagaAdapter } from './malaga-datos-agenda';
import { createCartagenaAdapter } from './cartagena-datos-cursos';
import { createGijonAdapter } from './gijon-datos-eventos';
import { createBarcelonaAgendaAdapter } from './barcelona-agenda';
import { createDibaLibrariesAdapter } from './diba-biblioteques';
import type { FetchOptions } from '../http';
import type { SourceAdapter, SourceConfig } from '../types';

/** The adapter for a source's platform; add one case per supported platform. */
export function adapterFor(
  source: SourceConfig,
  options: FetchOptions = {},
): SourceAdapter {
  switch (source.platform) {
    case 'miram':
      return createMiramAdapter(options);
    case 'alicante-aula-abierta':
      return createAulaAbiertaAdapter(options);
    case 'tarragona-centres-civics':
      return createTarragonaAdapter(options);
    case 'zaragoza-centros-civicos':
      return createZaragozaAdapter(options);
    case 'girona-centres-civics':
      return createGironaAdapter(options);
    case 'vitoria-gasteiz-actividades':
      return createVitoriaAdapter(options);
    case 'el-prat-cursos':
      return createElPratAdapter(options);
    case 'sabadell-centres-civics':
      return createSabadellAdapter(options);
    case 'reus-inscripcions':
      return createReusAdapter(options);
    case 'madrid-datos-cursos':
      return createMadridAdapter(options);
    case 'madrid-datos-agenda':
      return createMadridAgendaAdapter(options);
    case 'malaga-datos-agenda':
      return createMalagaAdapter(options);
    case 'cartagena-datos-cursos':
      return createCartagenaAdapter(options);
    case 'gijon-datos-eventos':
      return createGijonAdapter(options);
    case 'barcelona-agenda':
      return createBarcelonaAgendaAdapter(options);
    case 'diba-biblioteques':
      return createDibaLibrariesAdapter(options);
  }
}
