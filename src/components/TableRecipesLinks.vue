<template>
    <div>
        <v-data-table density="compact" :headers="table_headers" :items="recipe.recipes_links" class="elevation-1" :items-per-page="10000" :sort-by="[{key:'name',order:'asc'}]" fixed-header :height="$attrs.height" ref="table_recipes_links">
            <template #item.photo="{item}"><div :data-test="`TableRecipesLinks_Photo${item.id}`"><MiniImage v-if="item.thumbnail" :title="item.description || recipe.name" :thumbnail="item.thumbnail" :content-url="item.files ? item.files.url_content : null" /></div></template>
            <template #item.datetime="{item}">{{localtime(item.datetime)}}</template>
            <template #item.type="{item}"><div v-html="useStore().recipes_links_types.get(item.type).localname"></div></template> 
            <template #item.link="{item}"><div @click="on_link_click(item)">{{item.link}}</div></template> 
            <template #item.mime="{item}"><span :data-test="`TableRecipesLinks_Mime${item.id}`">{{ show_mime(item)}}</span></template>
            <template #item.size="{item}"><span :data-test="`TableRecipesLinks_Size${item.id}`">{{ show_size(item)}}</span></template>
            
            <template #item.actions="{item}">
                <v-icon v-if="item.files" small class="mr-2" @click="downloadItem(item)">mdi-download</v-icon>
                <v-icon :data-test="`TableRecipesLinks_IconEdit${item.id}`" small class="mr-2" @click="editItem(item)">mdi-pencil</v-icon>
                <v-icon :data-test="`TableRecipesLinks_IconDelete${item.id}`" small class="mr-2" @click="deleteItem(item)">mdi-delete</v-icon>
            </template>
            <template #bottom></template>
        </v-data-table>   
        <!-- ItemCRUD DIALOG -->
        <v-dialog v-model="recipes_links_crud_dialog" width="70%">
            <v-card class="pa-3">
                <RecipesLinksCRUD :recipes_links="recipes_links" :mode="recipes_links_crud_mode" :key="key"  @cruded="on_RecipesLinksCRUD_cruded()"></RecipesLinksCRUD>
            </v-card>
        </v-dialog>
    </div>
</template>
<script>
    import axios from 'axios'
    import RecipesLinksCRUD from './RecipesLinksCRUD.vue'
    import MiniImage from './MiniImage.vue'
    import {empty_recipes_links} from '../empty_objects.js'
    import { hyperlinked_url } from '@/functions'
    import { localtime } from 'vuetify_rules'
    import { useStore } from '@/store.js'
    export default {
        components:{
            RecipesLinksCRUD,
            MiniImage,
        },
        props: {
            recipe: { //Global recipe seriealizer
                required: true
            },
        },
        data: function(){
            return {
                recipes_links_crud_dialog:false,
                recipes_links_crud_mode:null,

                table_headers: [
                    { title: this.$t('Photo'), key: 'photo', sortable: true, width:"7%"},
                    { title: this.$t('Date and time'), key: 'datetime', sortable: true, width:"12%"},
                    { title: this.$t('Description'), key: 'description', sortable: true},
                    { title: this.$t('Type'), key: 'type', sortable: false, width:"10%"},
                    { title: this.$t('Link'), key: 'link', sortable: true, width:"30%"},
                    { title: this.$t('Mime'), key: 'mime', sortable: false , width:"12%"},
                    { title: this.$t('Size'), key: 'size', sortable: false , width:"12%"},
                    { title: this.$t('Actions'), key: 'actions', sortable: false, width: "7%"},
                ],
                items:[],
                key: 0,

                recipes_links:null,
            }
        },
        methods: {
            useStore,
            localtime,
            empty_recipes_links,
            hyperlinked_url,
            on_link_click(item){
                window.open(item.link, '_blank').focus()
            },

            on_new_click(type=3){
                this.recipes_links=this.empty_recipes_links()
                this.recipes_links.recipes=this.recipe.url
                this.recipes_links.type=this.useStore().recipes_links_types.get(this.hyperlinked_url("recipes_links_types",type)).url, // Web page link
                this.recipes_links_crud_mode="C"
                this.key=this.key+1
                this.recipes_links_crud_dialog=true
            },
            editItem(item){
                this.recipes_links=item
                this.recipes_links_crud_mode="U"
                this.key=this.key+1
                this.recipes_links_crud_dialog=true
            },
            deleteItem(item){
                this.recipes_links=item
                this.recipes_links_crud_mode="D"
                this.key=this.key+1
                this.recipes_links_crud_dialog=true
            },
            gotoLastRow(){
                this.$vuetify.goTo(10000, { container:  this.$refs.table_recipes_links.$el.childNodes[0] }) 
            },
            on_RecipesLinksCRUD_cruded(){
                this.key=this.key+1
                this.recipes_links_crud_dialog=false
                this.$emit("cruded")
            },

            downloadItem(item){
                axios.get(item.files.url_content, this.myheaders())
                .then((response) => {
                    const downloadLink = document.createElement("a")
                    downloadLink.href = response.data
                    downloadLink.download = `CT.RL.${this.recipe.name.slice(0,30)}.${item.id}${item.files.extension}`
                    downloadLink.click()
                }, (error) => {
                    this.parseResponseError(error)
                });
            },
            show_mime(item){
                if (item.files){
                    return item.files.mime
                }
                return ""

            },
            show_size(item){
                if (item.files){
                    return item.files.humansize
                }
                return ""

            }
        },
    }
</script>