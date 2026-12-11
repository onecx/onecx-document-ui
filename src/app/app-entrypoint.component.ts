import { Component, OnInit, inject } from '@angular/core'
import { RouterModule } from '@angular/router'
import { TranslateService } from '@ngx-translate/core'
import { PrimeNG } from 'primeng/config'
import { merge, mergeMap } from 'rxjs'

@Component({
  selector: 'app-root',
  imports: [RouterModule],
  templateUrl: './app-entrypoint.component.html'
})
export class AppEntrypointComponent implements OnInit {
  private readonly config = inject(PrimeNG)
  private readonly translateService = inject(TranslateService)

  ngOnInit(): void {
    merge(
      this.translateService.onLangChange,
      this.translateService.onTranslationChange,
      this.translateService.onFallbackLangChange
    )
      .pipe(mergeMap(() => this.translateService.get('primeng')))
      .subscribe((res) => this.config.setTranslation(res))
  }
}
