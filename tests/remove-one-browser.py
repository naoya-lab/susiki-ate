// Run with Python Playwright against a local checkout.
import os, subprocess, time, unittest
from playwright.sync_api import sync_playwright
class RemoveOneBrowser(unittest.TestCase):
 def test_mobile(self):
  server=subprocess.Popen(['python','-m','http.server','8765'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  try:
   time.sleep(1)
   with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
    for width in [320,375,390,430]:
     page=browser.new_page(viewport={'width':width,'height':780},is_mobile=True,has_touch=True)
     errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
     page.add_init_script("localStorage.setItem('remove-one-tutorial-v1','1')")
     page.goto('http://127.0.0.1:8765/remove-one.html')
     page.locator('#hand button').nth(0).click();page.locator('#hand button').nth(1).click()
     page.get_by_role('button',name='2枚を公開').click()
     self.assertEqual(page.locator('#hand button').count(),2)
     self.assertTrue(page.get_by_role('button',name='1枚を確定').is_disabled())
     page.locator('#hand button').nth(0).click();page.locator('#hand button').nth(1).click()
     self.assertEqual(page.locator('#hand button[aria-pressed=true]').count(),1)
     self.assertEqual(page.locator('#round').inner_text(),'ラウンド 1 / 18')
     page.get_by_role('button',name='1枚を確定').click()
     self.assertEqual(page.locator('#hand .result-card').count(),7)
     self.assertTrue(page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
     self.assertEqual(errors,[])
     page.close()
    browser.close()
  finally: server.terminate();server.wait()
if __name__=='__main__': unittest.main()
