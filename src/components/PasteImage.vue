<!--
    Returns a js object with base64 image, mime and jsimage

    Can set RulesSelection to component to set required

    This is VUE-3 version
-->

<template>
    <div>
        <v-container class="d-flex">
            <v-row class="flex-nowrap" align-self="center">
                <v-col align-self="center">
                    <v-text-field data-test="PasteImage_TextField" :readonly="readonly || text_readonly" @paste="pasteFunction" v-model="text" variant="outlined" prepend-icon="mdi-image" :append-icon="(!readonly && text) ? 'mdi-backspace' : undefined" @click:prepend="on_click_prepend" @click:append="on_text_backspace" :autofocus="!readonly" :placeholder="$t('Press Ctrl-V to paste an image')" :label="$t('Press Ctrl-V to paste an image')" :rules="rules"></v-text-field>
                    <input data-test="PasteImage_FileInput" ref="fileInput" type="file" accept="image/*" style="display: none;" @change="on_file_selected" />
                </v-col>
                <v-col class="flex-grow-0">
                    <v-card variant="outlined">
                        <v-img data-test="PasteImage_Preview" contain :width="height" :height="height" :src="preview_src"></v-img>
                    </v-card>
                </v-col>
            </v-row>
        </v-container>
    </div>
</template>

<script>
    export default {
        emits: ['update:modelValue'],
        data () {
            return {
                new_image: this.empty_image(),
                text: "",
                text_readonly: false,
            }
        },
        props: {
            modelValue: { //Can be an object (empty_image) or null
                required: true,
                default: null,
            },
            initialImage: { //Existing image data url / src to preview when updating or viewing
                type: String,
                required: false,
                default: null,
            },
            readonly: {
                type: Boolean,
                required: false,
                default: false,
            },
            rules: {
                type: Array,
                required: false,
                default: () => [],
            },
            height: { // Persons merge
                required: false,
                default: 200,
            },
        },
        computed: {
            preview_src(){
                return this.new_image?.jsimage || this.initialImage || null
            },
        },
        watch: {
            modelValue(val){
                if (val == null){
                    this.new_image = this.empty_image()
                    this.text = ""
                    this.text_readonly = false
                } else {
                    this.new_image = val
                }
            },
        },
        methods: {
            empty_image(){
                return {
                    image: null,
                    mime: null,
                    jsimage: null, //String with mime
                }
            },
            on_click_prepend(){
                if (this.readonly) return
                this.$refs.fileInput.click()
            },
            async on_file_selected(event){
                const file = event.target.files?.[0]
                if (!file) return
                await this.setImageFromBlob(file)
                event.target.value = ""
            },
            on_text_backspace(){
                if (this.readonly) return
                this.text = ""
                this.text_readonly = false
                this.new_image = this.empty_image()
                this.$emit('update:modelValue', null)
            },
            async setImageFromBlob(blob){
                this.new_image = await this.addImage(blob)
                this.text = this.$t("[Image pasted]")
                this.text_readonly = true
                this.$emit('update:modelValue', this.new_image)
            },
            async pasteFunction(pasteEvent, callback){
                if (this.readonly) return
                if (pasteEvent.clipboardData == false){
                    if (typeof(callback) == "function"){
                        callback(undefined)
                    }
                    return
                }

                var items = pasteEvent.clipboardData.items
                if (items == undefined){
                    if (typeof(callback) == "function"){
                        callback(undefined)
                    }
                    return
                }
                for (var i = 0; i < items.length; i++) {
                    if (items[i].type.indexOf("image") == -1) continue
                    pasteEvent.preventDefault()
                    var blob = items[i].getAsFile()
                    await this.setImageFromBlob(blob)
                    break
                }
            },
            addImage(file){
                return new Promise((resolve, reject) => {
                    var reader = new FileReader()
                    reader.onload = function() {
                        const result = reader.result
                        var r = {
                            jsimage: result,
                            image: result.split(",")[1],
                            mime: result.split(";base64,")[0].split(":")[1],
                        }
                        return resolve(r)
                    }
                    reader.onerror = function(error){
                        return reject(error)
                    }
                    reader.readAsDataURL(file)
                })
            },
        },
        created(){
            if (this.modelValue == null){
                this.new_image = this.empty_image()
            } else {
                this.new_image = this.modelValue
            }
        }
    }
</script>
