import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Hero } from '../../components/hero/hero';
import { TurfDataService } from '../../services/turf-data.service';
import { ScrollRevealDirective } from '../../services/scroll-reveal.directive';

@Component({
  selector: 'app-facilities',
  standalone: true,
  imports: [RouterLink, LucideDynamicIcon, Hero, ScrollRevealDirective],
  templateUrl: './facilities.html',
  styleUrl: './facilities.scss',
})
export class Facilities {
  readonly data = inject(TurfDataService);
}
