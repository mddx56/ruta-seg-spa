import { describe, expect, test } from 'vitest'

import type { CategorizedDevice } from '@/types/categorized-device'
import { filterFleet, sortFleet, type FleetFilter } from './fleet-list'

const device = (placa: string, category: CategorizedDevice['category'], second = 0) =>
    ({ imei: `imei-${placa}`, placa, category, last_seen: new Date(second * 1000).toISOString() }) as CategorizedDevice

const fleet = [device('CCC', 'live', 30), device('AAA', 'parked', 10), device('BBB', 'offline', 20)]
const everything: FleetFilter = { tab: 'all', query: '', alerted: null, only: null }
const plates = (list: CategorizedDevice[]) => list.map((item) => item.placa)

describe('filterFleet', () => {
    test('combina pestaña, texto, alertas y marcados', () => {
        expect(plates(filterFleet(fleet, everything))).toEqual(['CCC', 'AAA', 'BBB'])
        expect(plates(filterFleet(fleet, { ...everything, tab: 'offline' }))).toEqual(['BBB'])
        expect(plates(filterFleet(fleet, { ...everything, query: ' aa ' }))).toEqual(['AAA'])
        expect(plates(filterFleet(fleet, { ...everything, alerted: new Set(['imei-CCC']) }))).toEqual(['CCC'])
        expect(plates(filterFleet(fleet, { ...everything, only: new Set(['imei-AAA', 'imei-BBB']) }))).toEqual(['AAA', 'BBB'])
    })
})

describe('sortFleet', () => {
    test('ordena por cada criterio sin modificar la lista original', () => {
        const alerted = new Set(['imei-BBB'])
        expect(plates(sortFleet(fleet, 'plate', alerted))).toEqual(['AAA', 'BBB', 'CCC'])
        expect(plates(sortFleet(fleet, 'alerts', alerted))).toEqual(['BBB', 'AAA', 'CCC'])
        expect(plates(sortFleet(fleet, 'offline', alerted))).toEqual(['BBB', 'AAA', 'CCC'])
        expect(plates(sortFleet(fleet, 'recent', alerted))).toEqual(['CCC', 'BBB', 'AAA'])
        expect(plates(fleet)).toEqual(['CCC', 'AAA', 'BBB'])
    })
})
