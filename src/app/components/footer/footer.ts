import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { TurfDataService } from '../../services/turf-data.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink, LucideDynamicIcon],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  readonly data = inject(TurfDataService);
}
