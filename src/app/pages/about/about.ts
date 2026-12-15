import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Hero } from '../../components/hero/hero';
import { TurfDataService } from '../../services/turf-data.service';
import { ScrollRevealDirective } from '../../services/scroll-reveal.directive';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, LucideDynamicIcon, Hero, ScrollRevealDirective],
  templateUrl: './about.html',
  styleUrl: './about.scss',
})
export class About {
  readonly data = inject(TurfDataService);
}
