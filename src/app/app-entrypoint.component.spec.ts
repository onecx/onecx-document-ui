import { TestBed } from '@angular/core/testing'
import { provideRouter } from '@angular/router'
import {} from '@ngx-translate/core'
import { FallbackLangChangeEvent, LangChangeEvent, TranslateService, TranslationChangeEvent } from '@ngx-translate/core'
import { of, Subject } from 'rxjs'
import { PrimeNG } from 'primeng/config'

import { provideAppStateServiceMock } from '@onecx/angular-integration-interface/mocks'
import { provideTranslateTestingService } from '@onecx/angular-testing'

import { AppEntrypointComponent } from './app-entrypoint.component'

describe('AppEntrypointComponent', () => {
  let onLangChange$: Subject<LangChangeEvent>
  let onTranslationChange$: Subject<TranslationChangeEvent>
  let onFallbackLangChange$: Subject<FallbackLangChangeEvent>
  let component: AppEntrypointComponent
  let translateService: TranslateService
  let primeNgConfig: jest.Mocked<PrimeNG>

  beforeEach(() => {
    onLangChange$ = new Subject<LangChangeEvent>()
    onTranslationChange$ = new Subject<TranslationChangeEvent>()
    onFallbackLangChange$ = new Subject<FallbackLangChangeEvent>()

    primeNgConfig = {
      setTranslation: jest.fn()
    } as unknown as jest.Mocked<PrimeNG>

    TestBed.configureTestingModule({
      imports: [AppEntrypointComponent],
      providers: [
        provideAppStateServiceMock(),
        provideRouter([]),
        { provide: PrimeNG, useValue: primeNgConfig },
        provideTranslateTestingService({
          de: require('./src/assets/i18n/de.json'),
          en: require('./src/assets/i18n/en.json')
        })
      ]
    })

    translateService = TestBed.inject(TranslateService)
    translateService.setFallbackLang('en')
    jest.spyOn(translateService, 'get').mockReturnValue(of({ accept: 'OK' }))
    jest.spyOn(translateService, 'onLangChange', 'get').mockReturnValue(onLangChange$.asObservable())
    jest.spyOn(translateService, 'onTranslationChange', 'get').mockReturnValue(onTranslationChange$.asObservable())
    jest.spyOn(translateService, 'onFallbackLangChange', 'get').mockReturnValue(onFallbackLangChange$.asObservable())
    component = TestBed.createComponent(AppEntrypointComponent).componentInstance
  })

  it('should set PrimeNG translation when language change event is emitted', () => {
    component.ngOnInit()

    onLangChange$.next({ lang: 'en', translations: {} })

    expect(translateService.get).toHaveBeenCalledWith('primeng')
    expect(primeNgConfig.setTranslation).toHaveBeenCalledWith({ accept: 'OK' })
  })

  it('should set PrimeNG translation when translation change event is emitted', () => {
    component.ngOnInit()

    onTranslationChange$.next({ lang: 'en', translations: {} })

    expect(translateService.get).toHaveBeenCalledWith('primeng')
    expect(primeNgConfig.setTranslation).toHaveBeenCalledWith({ accept: 'OK' })
  })

  it('should set PrimeNG translation when fallback language change event is emitted', () => {
    component.ngOnInit()

    onFallbackLangChange$.next({ lang: 'en', translations: {} })

    expect(translateService.get).toHaveBeenCalledWith('primeng')
    expect(primeNgConfig.setTranslation).toHaveBeenCalledWith({ accept: 'OK' })
  })
})
