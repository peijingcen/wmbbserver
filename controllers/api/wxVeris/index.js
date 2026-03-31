'use strict';

var request = require('request');
var wxApp = {
  AppID: 'wx073bc48322db1362',
  AppSecret: 'fa5f7d82c32a2b3e147968077da27434'
};
var state = 'Fh24fS2a3';

var getWxToken = function (code, callback) {
  var options = {
    method: 'get',
    url: 'https://api.weixin.qq.com/sns/oauth2/access_token?appid=' + wxApp.AppID + '&secret=' + wxApp.AppSecret +
    '&code=' + code + '&grant_type=authorization_code'
  };
  request(options, function (err, resp, body) {
    callback(err,resp,body)
  })
};
//body内容
/*{ "access_token":"ACCESS_TOKEN", //网页授权接口调用凭证
"expires_in":7200,               //access_token接口调用凭证超时时间，单位（秒）
"refresh_token":"REFRESH_TOKEN", //用户刷新access_token
"openid":"OPENID",               //用户唯一标识
"scope":"SCOPE" }                //用户授权的作用域，使用逗号（,）分隔
*/


module.exports = function (router) {
  //列表
  router.get('/', function(req, res) {
    var code = req.query.code;
    var statTmp = req.query.state;
    if (state == statTmp){
      getWxToken(code,function (err, resp, body) {
        if(!err && body){
          var resObj = JSON.parse(body);
          res.render('weixin/binding.html', {openid: resObj.openid});
          //res.end('{\"err\":false,\"openid\":\"' + resObj.openid + '\"}');
        }
      })
    }
    else {
      res.render('index', {openid: ''});
      //res.end('{\"err\":true,\"errMsg\":\"state异常\"}');
    }
  });
};
