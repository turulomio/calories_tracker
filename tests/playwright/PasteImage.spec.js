import path from 'path';
import { test, expect } from './fixtures.js';
import {
    mymenuinline_selection,
    v_text_input_settext,
    promise_to_get_response,
} from './reusing/playwright_vuetify.js';
import { recipes_add_from_Recipes } from './commons.js';

const IMG_PNG = path.resolve('src/assets/calories_tracker.png');
const IMG_JPG = path.resolve('src/assets/no_image.jpg');

test('PasteImage in RecipesLinks create and update', async ({ page }) => {
    await page.getByTestId('LateralIcon').click();
    await page.getByTestId('LateralRecipes').click();

    const recipe = await recipes_add_from_Recipes(page, 'Recipe for PasteImage Test');
    await page.getByTestId(`Recipes_Table_Row${recipe.id}`).click();

    // Add a new recipe main photo (index 0, 1 in RecipesView_MyMenuInline)
    await mymenuinline_selection(page, 'RecipesView_MyMenuInline', 0, 1);

    // Select initial PNG image via PasteImage
    await page.getByTestId('PasteImage_FileInput').setInputFiles(IMG_PNG);
    const previewImg = page.getByTestId('PasteImage_Preview').locator('img');
    await expect(previewImg).toHaveAttribute('src', /^data:image\/png;base64,/);

    const postPromise = promise_to_get_response(page, '/api/recipes_links/', 'POST');
    await page.getByTestId('RecipesLinksCRUD_Button').click();
    const createdLink = await postPromise;
    await expect(page.getByTestId('RecipesLinksCRUD_Button')).toBeHidden();

    // Verify table shows initial mime, size, and thumbnail
    await expect(page.getByTestId(`TableRecipesLinks_Mime${createdLink.id}`)).toHaveText('image/png');
    await expect(page.getByTestId(`TableRecipesLinks_Size${createdLink.id}`)).toHaveText('30.0 KiB');
    const rowThumbImg = page.getByTestId(`TableRecipesLinks_Photo${createdLink.id}`).locator('img');
    await expect(rowThumbImg).toBeVisible();
    const initialThumbSrc = await rowThumbImg.getAttribute('src');

    // Edit recipe link: verify existing image is previewed in PasteImage
    await page.getByTestId(`TableRecipesLinks_IconEdit${createdLink.id}`).click();
    await expect(previewImg).toHaveAttribute('src', initialThumbSrc);

    // Replace with JPEG image
    await page.getByTestId('PasteImage_FileInput').setInputFiles(IMG_JPG);
    await expect(previewImg).toHaveAttribute('src', /^data:image\/jpeg;base64,/);

    const putPromise = promise_to_get_response(page, `/api/recipes_links/${createdLink.id}/`, 'PUT');
    await page.getByTestId('RecipesLinksCRUD_Button').click();
    await putPromise;
    await expect(page.getByTestId('RecipesLinksCRUD_Button')).toBeHidden();

    // Verify updated mime, size, and thumbnail in table
    await expect(page.getByTestId(`TableRecipesLinks_Mime${createdLink.id}`)).toHaveText('image/jpeg');
    await expect(page.getByTestId(`TableRecipesLinks_Size${createdLink.id}`)).toHaveText('12.9 KiB');
    await expect(rowThumbImg).toBeVisible();
    const updatedThumbSrc = await rowThumbImg.getAttribute('src');
    expect(updatedThumbSrc).not.toBe(initialThumbSrc);
});

test('PasteImage in Pots create and update', async ({ page }) => {
    await page.getByTestId('LateralIcon').click();
    await page.getByTestId('LateralPots').click();

    // Add a new pot with PNG photo
    await mymenuinline_selection(page, 'Pots_MyMenuInline', 0, 0);
    await v_text_input_settext(page, 'PotsCRUD_Name', 'Pot for PasteImage Test');
    await v_text_input_settext(page, 'PotsCRUD_Diameter', '20');
    await v_text_input_settext(page, 'PotsCRUD_Weight', '500');
    await v_text_input_settext(page, 'PotsCRUD_Height', '10');
    await page.getByTestId('PasteImage_FileInput').setInputFiles(IMG_PNG);

    const previewImg = page.getByTestId('PasteImage_Preview').locator('img');
    await expect(previewImg).toHaveAttribute('src', /^data:image\/png;base64,/);

    const postPromise = promise_to_get_response(page, '/api/pots/', 'POST');
    await page.getByTestId('PotsCRUD_Button').click();
    const createdPot = await postPromise;
    await expect(page.getByTestId('PotsCRUD_Button')).toBeHidden();
    expect(createdPot.photo.mime).toBe('image/png');
    expect(createdPot.photo.humansize).toBe('30.0 KiB');

    // Edit pot: verify existing photo preview is shown
    await page.getByTestId(`Pots_Table_IconEdit${createdPot.id}`).click();
    await expect(previewImg).toBeVisible();
    const initialPotThumbSrc = await previewImg.getAttribute('src');
    expect(initialPotThumbSrc).toBeTruthy();

    // Replace pot photo with JPEG image
    await page.getByTestId('PasteImage_FileInput').setInputFiles(IMG_JPG);
    await expect(previewImg).toHaveAttribute('src', /^data:image\/jpeg;base64,/);

    const putPromise = promise_to_get_response(page, `/api/pots/${createdPot.id}/`, 'PUT');
    await page.getByTestId('PotsCRUD_Button').click();
    const updatedPot = await putPromise;
    await expect(page.getByTestId('PotsCRUD_Button')).toBeHidden();
    expect(updatedPot.photo.mime).toBe('image/jpeg');
    expect(updatedPot.photo.humansize).toBe('12.9 KiB');

    // Re-open edit and verify thumbnail updated
    await page.getByTestId(`Pots_Table_IconEdit${createdPot.id}`).click();
    await expect(previewImg).toBeVisible();
    const updatedPotThumbSrc = await previewImg.getAttribute('src');
    expect(updatedPotThumbSrc).not.toBe(initialPotThumbSrc);
});
