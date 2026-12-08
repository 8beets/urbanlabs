package fyi.urbanlabs

// Real documents saved from https://urbanlabs.fyi/api/v1/ on 2026-12-08 (the city list
// trimmed to two cities), so tests never depend on the live API.

internal const val ENTRY = """{
 "jsonapi": {
  "version": "1.1"
 },
 "data": null,
 "links": {
  "self": "/api/v1/",
  "cities": "/api/v1/cities"
 },
 "meta": {
  "generatedAt": "2026-12-08T08:14:50.356Z",
  "documentation": "https://github.com/8beets/urbanlabs/blob/main/docs/api.md"
 }
}"""

internal const val CITIES = """{
 "jsonapi": {
  "version": "1.1"
 },
 "data": [
  {
   "type": "cities",
   "id": "anoia",
   "attributes": {
    "name": "Anoia",
    "countryCode": "ES",
    "region": {
     "id": "catalunya",
     "name": "Catalunya"
    },
    "liveCourses": 4,
    "dataCredit": {
     "name": "Diputación de Barcelona – Red de Bibliotecas Municipales (CC BY 4.0)",
     "url": "https://dadesobertes.diba.cat/datasets/biblioteques-i-bibliobusos-agenda-dactivitats"
    }
   },
   "relationships": {
    "centres": {
     "links": {
      "related": "/api/v1/cities/anoia/centres"
     }
    },
    "courses": {
     "links": {
      "related": "/api/v1/cities/anoia/courses"
     }
    }
   },
   "links": {
    "self": "/api/v1/cities/anoia"
   }
  },
  {
   "type": "cities",
   "id": "barcelona",
   "attributes": {
    "name": "Barcelona",
    "countryCode": "ES",
    "region": {
     "id": "catalunya",
     "name": "Catalunya"
    },
    "liveCourses": 4237,
    "dataCredit": {
     "name": "Ayuntamiento de Barcelona",
     "url": "https://ajuntament.barcelona.cat/ca/avis-legal"
    }
   },
   "relationships": {
    "centres": {
     "links": {
      "related": "/api/v1/cities/barcelona/centres"
     }
    },
    "courses": {
     "links": {
      "related": "/api/v1/cities/barcelona/courses"
     }
    }
   },
   "links": {
    "self": "/api/v1/cities/barcelona"
   }
  }
 ],
 "links": {
  "self": "/api/v1/cities"
 },
 "meta": {
  "generatedAt": "2026-12-08T08:14:50.356Z"
 }
}"""

internal const val ANOIA_COURSES = """{
 "jsonapi": {
  "version": "1.1"
 },
 "data": [
  {
   "type": "courses",
   "id": "7b50963cd40bc78be8681a345034a578d2f2d9f8c0261b10f44d268002336fb5",
   "attributes": {
    "title": "Taller per a adults 'Corona de Nadal'",
    "topic": "altres",
    "startDate": "2026-12-10",
    "endDate": "2026-12-10",
    "schedule": "18:30 h (1:30 h)",
    "priceCents": 0,
    "currency": "EUR",
    "cancelled": false,
    "soldOut": false,
    "organizer": null,
    "municipality": "Santa Margarida de Montbui",
    "officialUrl": "https://bibliotecavirtual.diba.cat/detall-esdeveniment/-/contingut/351266/agenda-taller-corona-de-nadal",
    "lastVerifiedAt": "2026-12-08T05:05:55.915Z"
   },
   "relationships": {
    "centre": {
     "data": {
      "type": "centres",
      "id": "bib-santa-margarida-de-montbui-mont-agora"
     },
     "links": {
      "related": "/api/v1/centres/bib-santa-margarida-de-montbui-mont-agora"
     }
    },
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    }
   }
  },
  {
   "type": "courses",
   "id": "3922bc10206c5c954af32aa6b6e98a746d26ba41fd733e86c381a86b6bb6430d",
   "attributes": {
    "title": "Taller familiar de manualitats nadalenques",
    "topic": "arts-i-manualitats",
    "startDate": "2026-12-12",
    "endDate": "2026-12-12",
    "schedule": "Dissabte 11:00 h",
    "priceCents": null,
    "currency": null,
    "cancelled": false,
    "soldOut": false,
    "organizer": null,
    "municipality": "Òdena",
    "officialUrl": "https://bibliotecavirtual.diba.cat/detall-esdeveniment/-/contingut/241879426/agenda-taller-familiar-de-manualitats-nadalenques-1",
    "lastVerifiedAt": "2026-12-08T05:06:59.957Z"
   },
   "relationships": {
    "centre": {
     "data": {
      "type": "centres",
      "id": "bib-odena-l-atzavara"
     },
     "links": {
      "related": "/api/v1/centres/bib-odena-l-atzavara"
     }
    },
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    }
   }
  },
  {
   "type": "courses",
   "id": "d259c535783dd5a40188b22d9e6ffab56681570ed7389dc8486ed31e0807101b",
   "attributes": {
    "title": "Taller familiar de Nadal “Fem nadales amb gravat”",
    "topic": "altres",
    "startDate": "2026-12-14",
    "endDate": "2026-12-14",
    "schedule": "Dilluns 17:30 h",
    "priceCents": null,
    "currency": null,
    "cancelled": false,
    "soldOut": false,
    "organizer": null,
    "municipality": "Òdena",
    "officialUrl": "https://bibliotecavirtual.diba.cat/detall-esdeveniment/-/contingut/241879426/agenda-taller-familiar-de-nadal-fem-nadales-amb-gravat-",
    "lastVerifiedAt": "2026-12-08T05:06:59.957Z"
   },
   "relationships": {
    "centre": {
     "data": {
      "type": "centres",
      "id": "bib-odena-l-atzavara"
     },
     "links": {
      "related": "/api/v1/centres/bib-odena-l-atzavara"
     }
    },
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    }
   }
  },
  {
   "type": "courses",
   "id": "f95d65a7401fb12bbc55e1c8eeda5f5f44cfc277f165f819d6e096f9defdee8a",
   "attributes": {
    "title": "Taller familiar 'Fes el teu xaiet de llana pel pessebre'",
    "topic": "altres",
    "startDate": "2026-12-15",
    "endDate": "2026-12-15",
    "schedule": "17:30 h (19:00 h)",
    "priceCents": 0,
    "currency": "EUR",
    "cancelled": false,
    "soldOut": false,
    "organizer": null,
    "municipality": "Santa Margarida de Montbui",
    "officialUrl": "https://bibliotecavirtual.diba.cat/detall-esdeveniment/-/contingut/351266/agenda-taller-fes-el-teu-xaiet-de-llana",
    "lastVerifiedAt": "2026-12-08T05:05:55.915Z"
   },
   "relationships": {
    "centre": {
     "data": {
      "type": "centres",
      "id": "bib-santa-margarida-de-montbui-mont-agora"
     },
     "links": {
      "related": "/api/v1/centres/bib-santa-margarida-de-montbui-mont-agora"
     }
    },
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    }
   }
  }
 ],
 "links": {
  "self": "/api/v1/cities/anoia/courses"
 },
 "meta": {
  "generatedAt": "2026-12-08T08:14:50.356Z",
  "total": 4
 }
}"""

internal const val ANOIA_CENTRES = """{
 "jsonapi": {
  "version": "1.1"
 },
 "data": [
  {
   "type": "centres",
   "id": "bib-piera-biblioteca",
   "attributes": {
    "name": "Biblioteca (Piera)",
    "slug": "biblioteca-piera",
    "address": "Avinguda del Gall Mullat, 7, 08784 Piera",
    "officialUrl": "https://bibliotecavirtual.diba.cat/ca/piera-biblioteca",
    "description": null,
    "descriptionLanguage": null,
    "phone": "937 789 665",
    "email": "b.piera@diba.cat",
    "latitude": 41.527018,
    "longitude": 1.75157,
    "notice": null
   },
   "relationships": {
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    },
    "courses": {
     "links": {
      "related": "/api/v1/centres/bib-piera-biblioteca/courses"
     }
    }
   },
   "links": {
    "self": "/api/v1/centres/bib-piera-biblioteca"
   }
  },
  {
   "type": "centres",
   "id": "bib-vilanova-del-cami-biblioteca",
   "attributes": {
    "name": "Biblioteca (Vilanova del Camí)",
    "slug": "biblioteca-vilanova-del-cami",
    "address": "Centre Can Papasseit. Carrer Mare de Déu de Núria, 1, 08788 Vilanova del Camí",
    "officialUrl": "https://bibliotecavirtual.diba.cat/ca/vilanova-del-cami-biblioteca",
    "description": null,
    "descriptionLanguage": null,
    "phone": "938 035 014",
    "email": "b.vilanovac@diba.cat",
    "latitude": 41.5753975,
    "longitude": 1.6371756,
    "notice": null
   },
   "relationships": {
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    },
    "courses": {
     "links": {
      "related": "/api/v1/centres/bib-vilanova-del-cami-biblioteca/courses"
     }
    }
   },
   "links": {
    "self": "/api/v1/centres/bib-vilanova-del-cami-biblioteca"
   }
  },
  {
   "type": "centres",
   "id": "bib-igualada-central",
   "attributes": {
    "name": "Biblioteca Central (Igualada)",
    "slug": "biblioteca-central-igualada",
    "address": "Plaça de Cal Font, s/n, 08700 Igualada",
    "officialUrl": "https://bibliotecavirtual.diba.cat/ca/igualada-biblioteca-central",
    "description": null,
    "descriptionLanguage": null,
    "phone": "938 049 077",
    "email": "b.igualada.c@diba.cat",
    "latitude": 41.581089,
    "longitude": 1.618297,
    "notice": null
   },
   "relationships": {
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    },
    "courses": {
     "links": {
      "related": "/api/v1/centres/bib-igualada-central/courses"
     }
    }
   },
   "links": {
    "self": "/api/v1/centres/bib-igualada-central"
   }
  },
  {
   "type": "centres",
   "id": "bib-capellades-el-safareig",
   "attributes": {
    "name": "Biblioteca El Safareig (Capellades)",
    "slug": "biblioteca-el-safareig-capellades",
    "address": "Carrer del Pilar, 2, 08786 Capellades",
    "officialUrl": "https://bibliotecavirtual.diba.cat/ca/capellades-biblioteca-el-safareig",
    "description": null,
    "descriptionLanguage": null,
    "phone": "938 011 781",
    "email": "b.capellades.es@diba.cat",
    "latitude": 41.530122,
    "longitude": 1.683612,
    "notice": null
   },
   "relationships": {
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    },
    "courses": {
     "links": {
      "related": "/api/v1/centres/bib-capellades-el-safareig/courses"
     }
    }
   },
   "links": {
    "self": "/api/v1/centres/bib-capellades-el-safareig"
   }
  },
  {
   "type": "centres",
   "id": "bib-masquefa-maria-carme-junyent-figueras",
   "attributes": {
    "name": "Biblioteca Maria Carme Junyent Figueras (Masquefa)",
    "slug": "biblioteca-maria-carme-junyent-figueras-masquefa",
    "address": "Carrer Rogelio Rojo, 5-9, 08783 Masquefa",
    "officialUrl": "https://bibliotecavirtual.diba.cat/ca/masquefa-biblioteca-maria-carme-junyent-figueras",
    "description": null,
    "descriptionLanguage": null,
    "phone": "937 727 873",
    "email": "b.masquefa@diba.cat",
    "latitude": 41.501065,
    "longitude": 1.814297,
    "notice": null
   },
   "relationships": {
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    },
    "courses": {
     "links": {
      "related": "/api/v1/centres/bib-masquefa-maria-carme-junyent-figueras/courses"
     }
    }
   },
   "links": {
    "self": "/api/v1/centres/bib-masquefa-maria-carme-junyent-figueras"
   }
  },
  {
   "type": "centres",
   "id": "bib-santa-margarida-de-montbui-mont-agora",
   "attributes": {
    "name": "Biblioteca Mont-Àgora (Santa Margarida de Montbui)",
    "slug": "biblioteca-mont-agora-santa-margarida-de-montbui",
    "address": "Passeig Catalunya, s/n, 08710 Santa Margarida de Montbui",
    "officialUrl": "https://bibliotecavirtual.diba.cat/ca/santa-margarida-de-montbui-biblioteca-mont-agora",
    "description": null,
    "descriptionLanguage": null,
    "phone": "938 052 666",
    "email": "b.st.m.montbui@diba.cat",
    "latitude": 41.572912,
    "longitude": 1.605286,
    "notice": null
   },
   "relationships": {
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    },
    "courses": {
     "links": {
      "related": "/api/v1/centres/bib-santa-margarida-de-montbui-mont-agora/courses"
     }
    }
   },
   "links": {
    "self": "/api/v1/centres/bib-santa-margarida-de-montbui-mont-agora"
   }
  },
  {
   "type": "centres",
   "id": "bib-odena-l-atzavara",
   "attributes": {
    "name": "Biblioteca l'Atzavara (Òdena)",
    "slug": "biblioteca-l-atzavara-odena",
    "address": "Carrer de la Guixera, 8, 08711 Òdena",
    "officialUrl": "https://bibliotecavirtual.diba.cat/ca/odena-biblioteca-l-atzavara",
    "description": null,
    "descriptionLanguage": null,
    "phone": "937 006 630",
    "email": "b.odena@diba.cat",
    "latitude": 41.6065714,
    "longitude": 1.6400632,
    "notice": null
   },
   "relationships": {
    "city": {
     "data": {
      "type": "cities",
      "id": "anoia"
     },
     "links": {
      "related": "/api/v1/cities/anoia"
     }
    },
    "courses": {
     "links": {
      "related": "/api/v1/centres/bib-odena-l-atzavara/courses"
     }
    }
   },
   "links": {
    "self": "/api/v1/centres/bib-odena-l-atzavara"
   }
  }
 ],
 "links": {
  "self": "/api/v1/cities/anoia/centres"
 },
 "meta": {
  "generatedAt": "2026-12-08T08:14:50.356Z"
 }
}"""
