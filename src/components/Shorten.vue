<template>
<div class="container">
<div class="tile is-ancestor">
  <div class="tile is-parent">
    <div class="tile is-child box">
      <p class="title">Short URLs with Preview security!</p>
   <form @submit.prevent=shortenUrl(long_url)>
  <label class="label">Paste your long URL here:</label>
    <div class="field">
  <div class="control">
  <input class="input is-primary" v-model.trim="long_url" type="url" placeholder="Type or paste your long URL here!" required>
    </div>
  </div>
  <button type="submit" class="button is-primary" :class="{ 'is-loading': saving }" :disabled="saving">Shorten</button><br>
 </form>
 <p v-if="error" class="has-text-danger" role="alert">{{ error }}</p>


 <div v-if="showhideShortBox" class="tile is-child box">
<!-- <h1 class="title">Your short URL: <strong>{{ short_url }}</strong></h1> -->
  <div class="field">
  <div class="control">
<!--textfield 4 copy2Clipboard function-->
 <input class="input is-primary" type="text" :value=short_url id="myInput">
   </div>
  </div>
<button class="button is-primary" v-on:click="copy2Clipboard()">Copy short URL</button>
    </div>



  </div>
   </div>
  <div class="tile is-4 is-vertical is-parent">
    <div class="tile is-child box">
      <p class="title">tnxz.nl</p>
     <h2 class="subtitle has-text-primary">For use in tweets, FB messages, email etc</h2>
    </div>
    <div class="tile is-child box">
      <p class="title">Terms of Service</p>
      <p>Tnxz.nl was created as a free service to make posting long URLs easier, 
        and may only be used for actual URLs. Using it for spamming or
         illegal purposes is forbidden and any such use will result in the 
         service being disabled and you may be reported to all ISPs involved 
         and to the proper governmental agencies. 
        This service is provided without warranty of any kind.</p>
    </div>
  </div>
</div>
</div>
</div>
</template>
<script>
import { db } from '../main'
import firebase from 'firebase/app'
import { safeUrl, newCode } from '../links'
export default {
     name: 'Shorten',
  data () {
    return {
      long_url: '', 
      random_string: '', 
      short_url: '',
      showhideShortBox: false,
      saving: false,
      error: ''
    }
    
},
methods: {
// Create short URL, add short & long to Firestore and show it only once it is saved
shortenUrl: function (long_url) {
  this.error = ''
  this.showhideShortBox = false
  const target = safeUrl(long_url)
  if (!target) {
    this.error = 'Only links that start with http:// or https:// can be shortened.'
    return
  }
  this.saving = true
  const random_string = newCode()
  // The code is the document id, so one code can only ever hold one link
  const linkRef = db.collection('urls').doc(random_string)
  // Ask the server, not the offline cache, so an unreachable database is an error
  linkRef.get({ source: 'server' })
    .then(doc => {
      if (doc.exists) throw new Error('Short code already taken')
      return linkRef.set({
        long_url: target,
        random_string,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      })
    })
    .then(() => {
      this.short_url = 'https://tnxz.nl/' + random_string
      this.showhideShortBox = true
    })
    .catch(() => {
      this.error = 'Your link could not be saved. Please try again later.'
    })
    .then(() => { this.saving = false })
},

copy2Clipboard: function copy2Clipboard() {
    var copyText = document.getElementById("myInput")
   copyText.select()
    document.execCommand("copy")
        },
       }
}
</script>
<style scoped>
input.error {
  border-color: red;
}
/* Bulma's negative tile margins make phones scroll sideways */
@media screen and (max-width: 768px) {
  .tile.is-ancestor {
    margin-left: 0;
    margin-right: 0;
  }
}
</style>