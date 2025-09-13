import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filter'
})
export class FilterPipe implements PipeTransform {
  transform(items: any[], field: string, value: any): any[] {
    if (!items || !field || value === undefined || value === '') {
      return items;
    }

    return items.filter(item => {
      if (item && item[field]) {
        return item[field].toString().toLowerCase().includes(value.toString().toLowerCase());
      }
      return false;
    });
  }
}