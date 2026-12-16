import { provideHttpClientTesting } from '@angular/common/http/testing'
import { TestBed } from '@angular/core/testing'
import { MessageService } from 'primeng/api'
import { provideTranslateTestingService } from '@onecx/angular-testing'

import { AppComponent } from './app.component'
import { provideRouter } from '@angular/router'

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        MessageService,
        provideHttpClientTesting(),
        provideRouter([]),
        provideTranslateTestingService({
          de: require('./src/assets/i18n/de.json'),
          en: require('./src/assets/i18n/en.json')
        })
      ]
    }).compileComponents()
  })

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent)
    const app = fixture.componentInstance
    expect(app).toBeTruthy()
  })
})
