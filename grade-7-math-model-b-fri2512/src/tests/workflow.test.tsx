// @vitest-environment jsdom
import { it, expect, vi } from 'vitest';
import { render, fireEvent, screen, cleanup } from '@testing-library/react';
import App from '../App';
import { STORAGE_KEYS } from '../config';
it('saves, restores, reviews and submits using mocked fetch', async()=>{
 localStorage.clear(); window.scrollTo=vi.fn(); vi.stubGlobal('fetch',vi.fn(async()=>({text:async()=>'{"ok":true}'})));
 const first=render(<App/>); fireEvent.change(screen.getByLabelText('اسم الطالب'),{target:{value:'طالب تجريبي'}});fireEvent.click(screen.getByText('بدء الاختبار'));fireEvent.click(document.querySelectorAll<HTMLButtonElement>('button.option')[1]);expect(localStorage.getItem(STORAGE_KEYS.draft)).toContain('1 000 600 005');first.unmount();
 render(<App/>);expect(screen.getByText('طالب تجريبي')).toBeTruthy();fireEvent.click(screen.getByText('تسليم الاختبار'));expect(screen.getByText('مراجعة الإجابات قبل التسليم')).toBeTruthy();fireEvent.click(screen.getByText('تأكيد التسليم'));expect(await screen.findByText('تقرير TXT')).toBeTruthy();expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.attempts) || '[]')[0].meta.attemptId).toBeTruthy();cleanup();vi.unstubAllGlobals();
});
