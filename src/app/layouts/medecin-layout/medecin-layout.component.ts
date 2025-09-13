import { Component, OnInit } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';

@Component({
  selector: 'app-medecin-layout',
  templateUrl: './medecin-layout.component.html',
  styleUrls: ['./medecin-layout.component.css']
})
export class MedecinLayoutComponent implements OnInit {
  isHandset$: Observable<boolean>;
  sidenavOpened = true;

  constructor(private breakpointObserver: BreakpointObserver) {
    this.isHandset$ = this.breakpointObserver.observe(Breakpoints.Handset)
      .pipe(
        map(result => result.matches),
        shareReplay()
      );
  }

  ngOnInit(): void {
    this.isHandset$.subscribe(isHandset => {
      this.sidenavOpened = !isHandset;
    });
  }

  toggleSidenav(): void {
    this.sidenavOpened = !this.sidenavOpened;
  }
}