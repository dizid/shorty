<template>
<div class="container">
  <div class="tile is-parent is-vertical">
      <div class="tile is-child box">
<h1 v-if="error">There was an error:</h1>
<p> {{ error }}</p>
<template v-if="newlocation">
<h1 class="is-size-3">You are going to this URL:</h1>
<h2 class="is-size-5 has-text-danger"><a :href="newlocation">{{ newlocation }}</a> </h2>
<button class="button is-primary" v-on:click="reDirect(newlocation)">Go!</button>
</template>
</div>
<div v-if="newlocation" class="tile is-child box">
  <h2 class="is-size-3">A preview of this website:</h2>
  <div class="box">
 <a :href="newlocation"><img :src="thescreenshot" alt="Preview screenshot of the site that you are going too"></a> 
</div>
</div>
</div></div>
</template>
<script>
import { db } from '../main'
import { safeUrl, isCode } from '../links'
var thum = require('thum.io')

export default {
name: 'Redirection',

data () {
  return {
    error: '',
    newlocation: '',
  thescreenshot: '',
  todos: []
  }
},
mounted() {
  this.getRoute()
  },

methods: {

getRoute: function () {
  const code = this.$route.params.random_string
  const notFound = 'Sorry, this short link does not exist.'
  if (!isCode(code)) {
    this.error = notFound
    return
  }
  db.collection('urls').doc(code).get({ source: 'server' })
    .then(doc => {
      if (!doc.exists) {
        this.error = notFound
        return
      }
      const longUrl = safeUrl(doc.data().long_url)
      if (!longUrl) {
        this.error = 'This short link does not point to a web page, so it has been blocked.'
        return
      }
      this.newlocation = longUrl
      this.getScreenshot()
    })
    .catch(() => {
      this.error = 'Short links are not available right now. Please try again later.'
    })
},

reDirect: function(newlocation) {
  window.location = newlocation
      },

getScreenshot: function(newlocation) {
this.thescreenshot = '//image.thum.io/get/' + this.newlocation
}}}
</script>
