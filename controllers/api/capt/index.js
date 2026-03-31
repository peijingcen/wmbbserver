'use strict';

var captchapng = require('captchapng');
var captModel = require('../../../models/capt.js');

module.exports = function (router) {
    router.get('/', function (req, res) {
        var capt = parseInt(Math.random()*9000+1000);

        captModel.newCapt(capt, function(err, result){
           var pic = new captchapng(80, 30, capt); //width, height, numeric
           pic.color(96, 96, 96, 0); //background
           pic.color(160, 160, 160, 255); //paint

           var img = pic.getBase64();
			console.log('result='+JSON.stringify(result));
           res.end('{"err":false,"errMsg":"","capt":{"capi":' + result.insertId + ',"pic":"' + img + '"}}');
        });
    });
};
