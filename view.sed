s/return viewContainer;/viewContainer.dataset.fmBuild="nas";requestAnimationFrame(()=>mountNas(viewContainer));return viewContainer;/
s/handleDeleteSelected(){/async handleDeleteSelected(){/
s/handleDeleteFile(filePath,fileInfo){/async handleDeleteFile(filePath,fileInfo){/
339s/^if(!confirm(.*)){return;}$/const nasTargets=Array.from(selectedItems);if(!await nasDeleteDialog(nasTargets,true)){return;}/
340s/const promises=.*;selectedItems.clear();self.updateDeleteSelectedButton()/nasRemove(nasTargets).then(()=>{selectedItems.clear();self.updateDeleteSelectedButton()/
359s/if(confirm(.*format(itemTypeLabel,itemName))){fs.remove(filePath).*},updateLineNumbers/if(await nasDeleteDialog([filePath],false)){await nasRemove([filePath]);self.loadFileList(currentPath).then(()=>self.initResizableColumns());}},updateLineNumbers/
370,373s/popTimeout(null,E('p',_('File /document.getElementById('editor-container').dispatchEvent(new Event('nf-saved'));popTimeout(null,E('p',_('File /g
370,374s/pop(null,E('p',_('Failed /document.getElementById('editor-container').dispatchEvent(new Event('nf-save-error'));pop(null,E('p',_('Failed /g
327s/self.uploadFiles(files)/nasUpload(Array.from(files),currentPath)/
