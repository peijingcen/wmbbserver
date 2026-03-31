'use strict';

var request = require('request');
var MoneyGiftModel = require('../../../models/moneyGift.js');


var key = '3ddf547ca3917bbeee912100e63c741c'; //秘钥
var SendMoneyGift = function (wxtoken, moneyType,  callback) {
  var money = 0;
  var a = 0;
  var b = 0;
  var url = 'https://webpay.wumaobang.com/api.php';

  if (moneyType==1) {
    b=0;
  } else if (moneyType==2) {
    b=10;
  } else if (moneyType==3) {
    b=20
  }

  a = Math.random()*100;  //产生0-100的随机数  >95 发红包18.88，>80发红包8.88，其余发红包2.88
  if (a>95) {
    money = b+18.88;
  } else if (a>80){
    money = b+8.88;
  } else  {
    money = b+2.88;
  }
  request.post({url:url, form:{
    key:key,
    openid:wxtoken,
    total:money
  }}, callback)
};



module.exports = function (router) {
  //列表
  router.post('/', function(req, res) {
    var money = 0;
    var mch_billno = '';
    var Mbody = {};
    MoneyGiftModel.checkCode(req.body.capt, function(err, resultcaptlength){
      console.log('resultcaptlength='+resultcaptlength);
      if (resultcaptlength>0) {
        SendMoneyGift(req.body.wxtoken, resultcaptlength[0].moneyType,  function (error, response, body){
          if (!error && response.statusCode == 200) {
            Mbody = JSON.parse(response.body);
            console.log('status='+Mbody.status);
            console.log('money='+Mbody.money);
            console.log('message='+Mbody.message);
            console.log('body='+response.body);
            if (Mbody.status == 200) {
              money = Mbody.money;
              mch_billno = Mbody.mch_billno;
              //MoneyGiftModel.deleteMoneyGiftCode(req.body.capt,money,mch_billno);  //发完红包验证码，寿命截断，输入金钱和订单号
              res.end('{"err":false,"openid":"' + Mbody.openid + '","money":'+Mbody.money+',"errMsg":"领取成功，请到公众号首页查看"}');
            } else {
              res.end('{"err":true,"openid":"' + response.body.openid + '","errMsg":"'+response.body.message+'"}');
            }
          } else {
            res.end('{"err":true,"openid":"' + response.body.openid + '","errMsg":"红包发放失败"}');
          }
          console.log('response='+JSON.stringify(response));
        }) ;
      } else {
        res.end('{"err":true,"openid":"' + req.body.wxtoken + '","errMsg":"验证码已过期"}');
      }
    });
  });
};
